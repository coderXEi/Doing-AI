/**
 * 模块说明：空间成员检查器（预留）。
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  AccessChecker,
  AccessCode,
  AccessContext,
  AccessGrantedVia,
  AccessVerifyInternalResponse,
  DocumentEntity,
  ShareSettingsEntity,
} from '../types';
import { SpaceMemberEntity } from '../../spaces/entities/spaces-members.entity';

/**
 * 空间成员检查器（预留扩展点）
 */
@Injectable()
export class SpaceMemberChecker implements AccessChecker {
  /** 优先级（越小越先执行） */
  readonly priority = 3;
  /** 检查器名称 */
  readonly name = 'SpaceMemberChecker';

  constructor(
    @InjectRepository(SpaceMemberEntity)
    private readonly spaceMemberRepo: Repository<SpaceMemberEntity>,
  ) {}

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
    if (settings.shareScope !== 'space_all') return null;
    if (!ctx.userId || !document.spaceId) return null;

    const membership = await this.spaceMemberRepo.findOne({
      where: {
        spaceId: Number(document.spaceId),
        userId: ctx.userId,
      },
      select: ['id'],
    });

    if (!membership) return null;

    return {
      accessible: true,
      code: AccessCode.GRANTED,
      message: '空间成员访问通过',
      grantedVia: AccessGrantedVia.SPACE_MEMBER,
    };
  }
}
