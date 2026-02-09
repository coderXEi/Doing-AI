/**
 * 模块说明：Cookie Token 检查器。
 */

import { Injectable } from '@nestjs/common';
import {
  AccessChecker,
  AccessCode,
  AccessContext,
  AccessGrantedVia,
  AccessVerifyInternalResponse,
  DocumentEntity,
} from '../types';
import { AccessTokenService } from '../services/access-token.service';

/**
 * Token 检查器
 */
@Injectable()
export class TokenChecker implements AccessChecker {
  /** 优先级（越小越先执行） */
  readonly priority = 2;
  /** 检查器名称 */
  readonly name = 'TokenChecker';

  constructor(private readonly accessTokenService: AccessTokenService) {}

  /**
   * 检查 Cookie Token 是否有效
   * @param ctx 验证上下文
   * @param document 文档数据
   */
  async check(
    ctx: AccessContext,
    document: DocumentEntity,
  ): Promise<AccessVerifyInternalResponse | null> {
    if (!ctx.cookieToken) return null;

    const result = await this.accessTokenService.verifyToken(ctx.documentId, ctx.cookieToken, {
      ip: ctx.ip,
      userAgent: ctx.userAgent,
    });

    if (!result.valid) {
      return null;
    }

    return {
      accessible: true,
      code: AccessCode.GRANTED,
      message: 'Token 验证通过',
      grantedVia: AccessGrantedVia.TOKEN,
    };
  }
}
