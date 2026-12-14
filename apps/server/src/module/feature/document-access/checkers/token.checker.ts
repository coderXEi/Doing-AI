/**
 * 模块说明：Cookie Token 检查器。
 */

import { Injectable, Logger } from '@nestjs/common';
import {
  AccessChecker,
  AccessCode,
  AccessContext,
  AccessGrantedVia,
  AccessVerifyInternalResponse,
  DocumentEntity,
  ShareSettingsEntity,
} from '../types';
import { AccessTokenService } from '../services/access-token.service';

/**
 * Token 检查器
 *
 * 职责：
 * 1. 判断 Token 本身是否有效（存在、未过期）
 * 2. 评估 IP/UA 变化带来的风险，但不把环境变化直接等同于 Token 被盗
 * 3. 低风险放行并记录，中风险要求重新验证，高风险拒绝
 */
@Injectable()
export class TokenChecker implements AccessChecker {
  /** 优先级（越小越先执行） */
  readonly priority = 2;
  /** 检查器名称 */
  readonly name = 'TokenChecker';
  private readonly logger = new Logger(TokenChecker.name);

  constructor(private readonly accessTokenService: AccessTokenService) {}

  /**
   * 检查 Cookie Token 是否有效
   * @param ctx 验证上下文
   * @param document 文档数据
   */
  async check(
    ctx: AccessContext,
    document: DocumentEntity,
    settings?: ShareSettingsEntity,
  ): Promise<AccessVerifyInternalResponse | null> {
    // Token 只对“密码保护”的文档承担访问凭证职责。
    // 公开/空间分享文档不依赖 Token，不能因为旧 Cookie 或 UA 变化被误拦。
    if (!settings?.passwordHash) return null;

    // 用户正在提交密码时，优先走密码校验：
    // 旧 Cookie 可能已过期或处于中风险状态，不能让它阻塞重新验证。
    if (!ctx.cookieToken || ctx.password) return null;

    const result = await this.accessTokenService.verifyToken(ctx.documentId, ctx.cookieToken, {
      ip: ctx.ip,
      userAgent: ctx.userAgent,
    });

    if (!result.valid) {
      // 凭据本身不可信（例如未来接入的设备密钥不匹配）
      if (result.risk?.level === 'critical') {
        return {
          accessible: false,
          code: AccessCode.TOKEN_REJECTED,
          message: '访问凭据无效，请重新验证',
          meta: { riskReasons: result.risk.reasons },
        };
      }

      // Redis 故障时不要误清 Cookie，也不要误判为 Token 被盗
      if (result.reason === 'unavailable') {
        return {
          accessible: false,
          code: AccessCode.SERVER_ERROR,
          message: '访问验证服务暂时不可用，请稍后重试',
        };
      }

      if (result.reason === 'expired') {
        return {
          accessible: false,
          code: AccessCode.TOKEN_EXPIRED,
          message: '访问已过期，请重新验证',
        };
      }

      // 不存在或凭据不可信：交给后续检查器，由 PasswordChecker 决定是否要求密码
      return null;
    }

    const risk = result.risk ?? { level: 'none' as const, reasons: [] };

    if (risk.level === 'none') {
      return {
        accessible: true,
        code: AccessCode.GRANTED,
        message: 'Token 验证通过',
        grantedVia: AccessGrantedVia.TOKEN,
      };
    }

    if (risk.level === 'low') {
      // 仅 IP 变化：放行并记录，避免移动网络切换导致用户重新输密码
      await this.accessTokenService.touchToken(ctx.documentId, ctx.cookieToken, {
        ip: ctx.ip,
        userAgent: ctx.userAgent,
      });
      this.logger.log(
        `Access token environment changed with low risk: documentId=${ctx.documentId}, reasons=${risk.reasons.join(',')}`,
      );
      return {
        accessible: true,
        code: AccessCode.GRANTED,
        message: 'Token 验证通过（网络环境变化已记录）',
        grantedVia: AccessGrantedVia.TOKEN,
      };
    }

    if (risk.level === 'medium') {
      return {
        accessible: false,
        code: AccessCode.REVERIFY_REQUIRED,
        message: '检测到设备环境变化，请重新验证',
        meta: { riskReasons: risk.reasons },
      };
    }

    return {
      accessible: false,
      code: AccessCode.TOKEN_REJECTED,
      message: '访问凭据无效，请重新验证',
      meta: { riskReasons: risk.reasons },
    };
  }
}
