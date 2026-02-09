/**
 * 模块说明：协作者检查器（预留）。
 */

import { Injectable } from '@nestjs/common';
import {
  AccessChecker,
  AccessContext,
  AccessVerifyInternalResponse,
  DocumentEntity,
  ShareSettingsEntity,
} from '../types';

/**
 * 协作者检查器（预留扩展点）
 */
@Injectable()
export class CollaboratorChecker implements AccessChecker {
  /** 优先级（越小越先执行） */
  readonly priority = 4;
  /** 检查器名称 */
  readonly name = 'CollaboratorChecker';

  /**
   * 协作者校验（预留）
   * @param ctx 验证上下文
   * @param document 文档数据
   * @param settings 分享设置
   */
  async check(
    ctx: AccessContext,
    document: DocumentEntity,
    settings: ShareSettingsEntity,
  ): Promise<AccessVerifyInternalResponse | null> {
    // TODO: 后期实现协作者检查
    // 1. 读取文档协作者列表
    // 2. 判断 ctx.userId 是否为协作者
    // 3. 若是协作者，返回 GRANTED, grantedVia: COLLABORATOR
    // 4. 若不是，返回 null 交给下一个检查器
    return null;
  }
}
