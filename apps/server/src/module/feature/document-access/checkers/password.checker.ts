/**
 * 模块说明：密码验证检查器。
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
    if (!settings.passwordHash) return null;

    const meta: AccessMeta = {
      documentTitle: document.title,
      documentIcon: document.icon,
      passwordHint: settings.passwordHint ?? undefined,
    };

    try {
      if (!ctx.password) {
        return {
          accessible: false,
          code: AccessCode.PASSWORD_REQUIRED,
          message: '需要密码访问',
          meta,
        };
      }

      const limitResult = await this.accessTokenService.checkRateLimit(ctx.documentId, ctx.ip);
      if (!limitResult.allowed) {
        return {
          accessible: false,
          code: AccessCode.RATE_LIMITED,
          message: `请求过于频繁，请在 ${DEFAULT_TOKEN_CONFIG.attemptsTtl} 秒后再试`,
          meta: { ...meta, remainingAttempts: limitResult.remainingAttempts },
        };
      }

      const isValid = await this.shareSettingsService.verifyPassword(ctx.documentId, ctx.password);
      if (!isValid) {
        const count = await this.accessTokenService.incrementAttempts(ctx.documentId, ctx.ip);
        const remaining = Math.max(DEFAULT_TOKEN_CONFIG.maxAttempts - count, 0);
        return {
          accessible: false,
          code: AccessCode.PASSWORD_INCORRECT,
          message: '密码错误',
          meta: { ...meta, remainingAttempts: remaining },
        };
      }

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
        `Password access check failed for document ${ctx.documentId}`,
        (error as Error)?.stack,
      );
      return {
        accessible: false,
        code: AccessCode.SERVER_ERROR,
        message: '服务暂时不可用，请稍后再试',
        meta,
      };
    }
  }
}
