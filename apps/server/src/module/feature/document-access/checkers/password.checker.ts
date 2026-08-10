/**
 * 模块说明：密码验证检查器。
 *
 * 执行流程（顺序不可调换）：
 * 1. 文档未设置密码 → return null，交给下一个 Checker
 * 2. 入参边界检查 → documentId / ip 缺失时拒绝
 * 3. 锁定前置检查 → 已锁定则直接返回 RATE_LIMITED（优先于密码检查，
 *    这样用户被锁定后重新访问页面时看到的是"已锁定"而非"请输入密码"）
 * 4. 未提供密码 → 返回 PASSWORD_REQUIRED
 * 5. 验证密码 → 失败时通过 Lua 脚本原子递增计数
 * 6. 密码正确 → 重置计数 + 签发 Token
 */

import { Injectable, Logger } from '@nestjs/common';
import {
  AccessChecker,
  AccessCode,
  AccessContext,
  AccessGrantedVia,
  AccessMeta,
  AccessVerifyInternalResponse,
  DEFAULT_TOKEN_CONFIG,
  DocumentEntity,
  ShareSettingsEntity,
} from '../types';
import { AccessTokenService } from '../services/access-token.service';
import { ShareSettingsService } from '../services/share-settings.service';

/**
 * 密码检查器
 */
@Injectable()
export class PasswordChecker implements AccessChecker {
  /** 优先级（越小越先执行） */
  readonly priority = 5;
  /** 检查器名称 */
  readonly name = 'PasswordChecker';
  private readonly logger = new Logger(PasswordChecker.name);

  constructor(
    private readonly accessTokenService: AccessTokenService,
    private readonly shareSettingsService: ShareSettingsService,
  ) {}

  /**
   * 校验访问密码
   * @param ctx 验证上下文
   * @param document 文档数据
   * @param settings 分享设置
   */
  async check(
    ctx: AccessContext,
    document: DocumentEntity,
    settings: ShareSettingsEntity,
  ): Promise<AccessVerifyInternalResponse | null> {
    // ── 1. 文档未设置密码，交给下一个检查器 ──
    if (!settings.passwordHash) return null;

    const meta: AccessMeta = {
      documentTitle: document.title,
      documentIcon: document.icon,
      passwordHint: settings.passwordHint ?? undefined,
    };

    // ── 2. 入参边界检查 ──
    if (!ctx.documentId || !ctx.ip) {
      this.logger.warn(`Invalid access context: documentId=${ctx.documentId}, ip=${ctx.ip}`);
      return {
        accessible: false,
        code: AccessCode.SERVER_ERROR,
        message: '请求参数异常',
        meta,
      };
    }

    // ── 3. 锁定前置检查（先于密码检查） ──
    // 场景：用户已被锁定后重新访问页面（GET /access 不带密码），
    // 应直接返回锁定提示而非要求输入密码
    const limitResult = await this.safeCheckRateLimit(ctx.documentId, ctx.ip);
    if (!limitResult.allowed) {
      const retryAfterSeconds = await this.accessTokenService.getAttemptsRemainingTtl(
        ctx.documentId,
        ctx.ip,
      );
      return {
        accessible: false,
        code: AccessCode.RATE_LIMITED,
        message: '密码错误次数过多，该文档访问已被临时锁定',
        meta: { ...meta, remainingAttempts: 0, retryAfterSeconds },
      };
    }

    // ── 4. 未提供密码 ──
    if (!ctx.password) {
      return {
        accessible: false,
        code: AccessCode.PASSWORD_REQUIRED,
        message: '需要密码访问',
        meta,
      };
    }

    // ── 5. 验证密码 ──
    const verifyResult = await this.safeVerifyPassword(ctx.documentId, ctx.password);
    if (verifyResult.error) {
      return {
        accessible: false,
        code: AccessCode.SERVER_ERROR,
        message: '密码验证服务暂时不可用，请稍后再试',
        meta,
      };
    }

    // ── 5a. 密码错误：原子递增尝试次数 ──
    if (!verifyResult.valid) {
      // Lua 脚本原子操作：INCR + EXPIRE + remaining + TTL 一次性完成
      // 解决并发请求下 checkRateLimit（GET）与 incrementAttempts（INCR）之间的竞态
      const { remaining, retryAfterSeconds } =
        await this.accessTokenService.atomicIncrementAttempts(ctx.documentId, ctx.ip);

      // 最后一次尝试用尽，立即返回 RATE_LIMITED（与步骤 3 的前置检查不冗余：
      // 步骤 3 拦截的是"之前已被锁定"的用户，这里处理的是"这次错误刚好用尽"的即时反馈）
      if (remaining === 0) {
        return {
          accessible: false,
          code: AccessCode.RATE_LIMITED,
          message: '密码错误次数过多，该文档访问已被临时锁定',
          meta: { ...meta, remainingAttempts: 0, retryAfterSeconds },
        };
      }

      return {
        accessible: false,
        code: AccessCode.PASSWORD_INCORRECT,
        message: '密码错误',
        meta: { ...meta, remainingAttempts: remaining },
      };
    }

    // ── 6. 密码正确：重置计数 + 签发 Token ──
    try {
      await this.accessTokenService.resetAttempts(ctx.documentId, ctx.ip);
      const token = await this.accessTokenService.generateToken({
        documentId: ctx.documentId,
        userId: ctx.userId,
        grantedVia: AccessGrantedVia.PASSWORD,
        ip: ctx.ip,
        userAgent: ctx.userAgent,
      });

      return {
        accessible: true,
        code: AccessCode.GRANTED,
        message: '密码验证通过',
        grantedVia: AccessGrantedVia.PASSWORD,
        _token: token,
      };
    } catch (error) {
      this.logger.error(
        `Token generation failed for document ${ctx.documentId}`,
        (error as Error)?.stack,
      );
      return {
        accessible: false,
        code: AccessCode.SERVER_ERROR,
        message: '访问令牌生成失败，请稍后再试',
        meta,
      };
    }
  }

  /**
   * 安全地检查频率限制（异常时不阻断流程）
   */
  private async safeCheckRateLimit(
    documentId: string,
    ip: string,
  ): Promise<{ allowed: boolean; remainingAttempts: number }> {
    try {
      return await this.accessTokenService.checkRateLimit(documentId, ip);
    } catch (error) {
      this.logger.error(
        `Rate limit check failed for document ${documentId}`,
        (error as Error)?.stack,
      );
      // 频率限制检查失败时不阻断访问流程，给予最大剩余次数
      return { allowed: true, remainingAttempts: DEFAULT_TOKEN_CONFIG.maxAttempts };
    }
  }

  /**
   * 安全地验证密码（异常时返回错误标记）
   */
  private async safeVerifyPassword(
    documentId: string,
    password: string,
  ): Promise<{ valid: boolean; error: boolean }> {
    try {
      const valid = await this.shareSettingsService.verifyPassword(documentId, password);
      return { valid, error: false };
    } catch (error) {
      this.logger.error(
        `Password verification failed for document ${documentId}`,
        (error as Error)?.stack,
      );
      return { valid: false, error: true };
    }
  }
}
