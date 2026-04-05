/**
 * 妯″潡璇存槑锛氬垎浜寖鍥存鏌ュ櫒? */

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
 * 鍒嗕韩鑼冨洿妫€鏌ュ櫒
 */
@Injectable()
export class ShareScopeChecker implements AccessChecker {
  /** 浼樺厛绾э紙瓒婂皬瓒婂厛鎵ц锟?*/
  readonly priority = 6;
  /** 妫€鏌ュ櫒鍚嶇О */
  readonly name = 'ShareScopeChecker';

  /**
   * 妫€鏌ュ垎浜寖鍥?  * @param ctx 楠岃瘉涓婁笅鏂?  * @param document 鏂囨。鏁版嵁
   * @param settings 鍒嗕韩璁剧疆
   */
  async check(
    ctx: AccessContext,
    document: DocumentEntity,
    settings: ShareSettingsEntity,
  ): Promise<AccessVerifyInternalResponse | null> {
    if (settings.shareScope === 'public_all') {
      return {
        accessible: true,
        code: AccessCode.GRANTED,
        message: '鍏紑鍒嗕韩璁块棶閫氳繃',
        grantedVia: AccessGrantedVia.PUBLIC,
      };
    }

    if (settings.shareScope === 'space_all' && !ctx.userId) {
      return {
        accessible: false,
        code: AccessCode.LOGIN_REQUIRED,
        message: '闇€瑕佺櫥褰曞悗璁块棶',
      };
    }

    if (settings.shareScope === 'space_all' && ctx.userId) {
      return {
        accessible: false,
        code: AccessCode.MEMBERSHIP_REQUIRED,
        message: '闇€瑕佺┖闂存垚鍛樻潈闄愭墠鑳借闂?',
      };
    }

    return null;
  }
}
