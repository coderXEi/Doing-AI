/**
 * 模块说明：分享范围检查器。
 */

import { Injectable } from '@nestjs/common';
import {
  AccessChecker,
  AccessCode,
  AccessContext,
  AccessGrantedVia,
  AccessVerifyInternalResponse,
  DocumentEntity,
  ShareSettingsEntity,
} from '../types';

/**
 * 分享范围检查器
 */
@Injectable()
export class ShareScopeChecker implements AccessChecker {
  /** 优先级（越小越先执行） */
  readonly priority = 5;
  /** 检查器名称 */
  readonly name = 'ShareScopeChecker';

  /**
   * 检查分享范围
   * @param ctx 验证上下文
   * @param document 文档数据
   * @param settings 分享设置
   */
  async check(
    ctx: AccessContext,
    document: DocumentEntity,
    settings: ShareSettingsEntity,
  ): Promise<AccessVerifyInternalResponse | null> {
    if (!settings.isPublic) {
      return {
        accessible: false,
        code: AccessCode.SHARE_DISABLED,
        message: '分享已关闭',
      };
    }

    if (settings.shareScope === 'public_all') {
      return {
        accessible: true,
        code: AccessCode.GRANTED,
        message: '公开分享访问通过',
        grantedVia: AccessGrantedVia.PUBLIC,
      };
    }

    if (settings.shareScope === 'space_all' && !ctx.userId) {
      return {
        accessible: false,
        code: AccessCode.LOGIN_REQUIRED,
        message: '需要登录后访问',
      };
    }

    if (settings.shareScope === 'space_all' && ctx.userId) {
      // TODO: 当前阶段空间成员校验预留，暂时放行
      return {
        accessible: true,
        code: AccessCode.GRANTED,
        message: '空间分享访问通过',
        grantedVia: AccessGrantedVia.SPACE_MEMBER,
      };
    }

    return null;
  }
}
