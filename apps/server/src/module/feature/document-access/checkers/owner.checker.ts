/**
 * 模块说明：文档创建者检查器。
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

/**
 * 文档创建者检查器
 */
@Injectable()
export class OwnerChecker implements AccessChecker {
  /** 优先级（越小越先执行） */
  readonly priority = 0;
  /** 检查器名称 */
  readonly name = 'OwnerChecker';

  /**
   * 检查是否为文档创建者
   * @param ctx 验证上下文
   * @param document 文档数据
   */
  async check(
    ctx: AccessContext,
    document: DocumentEntity,
  ): Promise<AccessVerifyInternalResponse | null> {
    if (!ctx.userId) return null;
    if (ctx.userId !== document.createdBy) return null;

    return {
      accessible: true,
      code: AccessCode.GRANTED,
      message: '文档创建者访问通过',
      grantedVia: AccessGrantedVia.OWNER,
    };
  }
}
