import { ShareScopeChecker } from './share-scope.checker';
import {
  AccessCode,
  AccessContext,
  AccessGrantedVia,
  DocumentEntity,
  ShareSettingsEntity,
} from '../types';

describe('shareScopeChecker', () => {
  const checker = new ShareScopeChecker();

  const document: DocumentEntity = {
    id: 'doc-1',
    title: 'Doc',
    content: null,
    createdBy: 'owner-1',
    spaceId: '100',
    updatedAt: new Date('2026-04-05T00:00:00.000Z'),
    author: {
      id: 'owner-1',
      name: 'Owner',
    },
  };

  const baseCtx: AccessContext = {
    documentId: 'doc-1',
    ip: '127.0.0.1',
    userAgent: 'jest',
  };

  const baseSettings: ShareSettingsEntity = {
    exists: true,
    id: 'doc-1',
    documentId: 'doc-1',
    isPublic: true,
    shareScope: 'space_all',
    passwordHash: null,
    passwordHint: null,
    createdAt: new Date('2026-04-05T00:00:00.000Z'),
    updatedAt: new Date('2026-04-05T00:00:00.000Z'),
    createdBy: 'owner-1',
  };

  it('grants access when the share scope is public_all', async () => {
    const result = await checker.check(baseCtx, document, {
      ...baseSettings,
      shareScope: 'public_all',
    });

    expect(result).toEqual({
      accessible: true,
      code: AccessCode.GRANTED,
      message: '鍏紑鍒嗕韩璁块棶閫氳繃',
      grantedVia: AccessGrantedVia.PUBLIC,
    });
  });

  it('requires login for anonymous access when the share scope is space_all', async () => {
    const result = await checker.check(baseCtx, document, baseSettings);

    expect(result).toEqual({
      accessible: false,
      code: AccessCode.LOGIN_REQUIRED,
      message: '闇€瑕佺櫥褰曞悗璁块棶',
    });
  });

  it('requires membership for logged-in users who were not granted by prior checkers', async () => {
    const result = await checker.check(
      {
        ...baseCtx,
        userId: 'user-2',
      },
      document,
      baseSettings,
    );

    expect(result).toEqual({
      accessible: false,
      code: AccessCode.MEMBERSHIP_REQUIRED,
      message: '闇€瑕佺┖闂存垚鍛樻潈闄愭墠鑳借闂?',
    });
  });
});
