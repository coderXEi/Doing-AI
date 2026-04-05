/**
 * 妯″潡璇存槑锛氱┖闂存垚鍛樻鏌ュ櫒锛堥鐣欙級銆?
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
 * 绌洪棿鎴愬憳妫€鏌ュ櫒锛堥鐣欐墿灞曠偣锛?
 */
@Injectable()
export class SpaceMemberChecker implements AccessChecker {
  /** 浼樺厛绾э紙瓒婂皬瓒婂厛鎵ц锛?*/
  readonly priority = 3;
  /** 妫€鏌ュ櫒鍚嶇О */
  readonly name = 'SpaceMemberChecker';

  constructor(
    @InjectRepository(SpaceMemberEntity)
    private readonly spaceMemberRepo: Repository<SpaceMemberEntity>,
  ) {}

  /**
   * 绌洪棿鎴愬憳鏍￠獙锛堥鐣欙級
   * @param ctx 楠岃瘉涓婁笅鏂?
   * @param document 鏂囨。鏁版嵁
   * @param settings 鍒嗕韓璁剧疆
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
      message: '绌洪棿鎴愬憳璁块棶閫氳繃',
      grantedVia: AccessGrantedVia.SPACE_MEMBER,
    };
  }
}
