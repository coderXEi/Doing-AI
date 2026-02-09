/**
 * 模块说明：空间成员检查器（预留）。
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
 * 空间成员检查器（预留扩展点）
 */
@Injectable()
export class SpaceMemberChecker implements AccessChecker {
  /** 优先级（越小越先执行） */
  readonly priority = 3;
  /** 检查器名称 */
  readonly name = 'SpaceMemberChecker';

  /**
   * 空间成员校验（预留）
   * @param ctx 验证上下文
   * @param document 文档数据
   * @param settings 分享设置
   */
  async check(
    ctx: AccessContext,
    document: DocumentEntity,
    settings: ShareSettingsEntity,
  ): Promise<AccessVerifyInternalResponse | null> {
    // TODO: 后期实现空间成员检查
    // 1. 检查 document.spaceId 是否存在
    // 2. 检查 ctx.userId 是否为该空间成员
    // 3. 若是空间成员，返回 GRANTED, grantedVia: SPACE_MEMBER
    // 4. 若不是，返回 null 交给下一个检查器
    return null;
  }
}
