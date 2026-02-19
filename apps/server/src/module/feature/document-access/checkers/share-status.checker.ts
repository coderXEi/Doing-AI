/**
 * 模块说明：分享状态检查器。
 */

import { Injectable } from '@nestjs/common';
import {
  AccessChecker,
  AccessCode,
  AccessContext,
  AccessVerifyInternalResponse,
  DocumentEntity,
  ShareSettingsEntity,
} from '../types';

/**
 * 分享状态检查器
 */
@Injectable()
export class ShareStatusChecker implements AccessChecker {
  /** 优先级（越小越先执行） */
  readonly priority = 1;
  /** 检查器名称 */
  readonly name = 'ShareStatusChecker';

  /**
   * 检查分享是否开启
   * @param ctx 验证上下文
   * @param document 文档数据
   * @param settings 分享设置
   */
  async check(
    ctx: AccessContext,
    document: DocumentEntity,
    settings: ShareSettingsEntity,
  ): Promise<AccessVerifyInternalResponse | null> {
    // 分享设置不存在或未开启公开分享，都视为分享已关闭
    if (!settings.exists || !settings.isPublic) {
      return {
        accessible: false,
        code: AccessCode.SHARE_DISABLED,
        message: '该文档未开启公开分享',
      };
    }
    return null;
  }
}
