import { DocumentService } from 'src/module/feature/document/document.service';
import { ShareScope } from 'src/module/feature/document/entities/document.entity';
import { ShareSettingsService } from '../services/share-settings.service';
import { ACCESS_CHECKERS, AccessVerifyEngine } from './access-verify.engine';
import { AccessChecker, AccessCode, AccessContext } from '../types';

describe('accessVerifyEngine', () => {
  let documentService: jest.Mocked<Pick<DocumentService, 'findDocumentEntityById'>>;
  let shareSettingsService: jest.Mocked<Pick<ShareSettingsService, 'getByDocumentId'>>;

  beforeEach(() => {
    documentService = {
      findDocumentEntityById: jest.fn(),
    };
    shareSettingsService = {
      getByDocumentId: jest.fn(),
    };
  });

  const createEngine = (checkers: AccessChecker[]) =>
    new AccessVerifyEngine(
      documentService as unknown as DocumentService,
      shareSettingsService as unknown as ShareSettingsService,
      checkers,
    );

  const ctx: AccessContext = {
    documentId: 'doc-1',
    userId: 'user-1',
    ip: '127.0.0.1',
    userAgent: 'jest',
  };

  const ormDocument = {
    id: 'doc-1',
    title: 'Doc',
    icon: '📄',
    userId: 'owner-1',
    rootSpaceId: 100,
    updateTime: new Date('2026-04-05T00:00:00.000Z'),
    createBy: 'Owner',
  };

  it('returns NOT_FOUND when the document does not exist', async () => {
    documentService.findDocumentEntityById.mockResolvedValue(null);
    const engine = createEngine([]);

    const result = await engine.verify(ctx);

    expect(result).toMatchObject({
      accessible: false,
      code: AccessCode.NOT_FOUND,
    });
  });

  it('sorts checkers by priority and attaches document data to granted results', async () => {
    documentService.findDocumentEntityById.mockResolvedValue(ormDocument as any);
    shareSettingsService.getByDocumentId.mockResolvedValue({
      documentId: 'doc-1',
      isPublic: true,
      shareScope: ShareScope.PUBLIC_ALL,
      passwordHash: null,
      passwordHint: null,
      createdAt: new Date('2026-04-05T00:00:00.000Z'),
      updatedAt: new Date('2026-04-05T00:00:00.000Z'),
      createdBy: 'owner-1',
    } as any);

    const order: string[] = [];
    const checkerA: AccessChecker = {
      name: 'late-checker',
      priority: 20,
      check: jest.fn(async () => {
        order.push('late');
        return {
          accessible: true,
          code: AccessCode.GRANTED,
          message: 'ok',
        };
      }),
    };
    const checkerB: AccessChecker = {
      name: 'early-checker',
      priority: 10,
      check: jest.fn(async () => {
        order.push('early');
        return null;
      }),
    };

    const engine = createEngine([checkerA, checkerB]);
    const result = await engine.verify(ctx);

    expect(order).toEqual(['early', 'late']);
    expect(result.document).toEqual({
      id: 'doc-1',
      title: 'Doc',
      content: null,
      icon: '📄',
      coverImage: undefined,
      updatedAt: '2026-04-05T00:00:00.000Z',
      author: {
        id: 'owner-1',
        name: 'Owner',
        avatar: undefined,
      },
    });
  });

  it('falls back to SHARE_DISABLED when no checker grants or denies access', async () => {
    documentService.findDocumentEntityById.mockResolvedValue(ormDocument as any);
    shareSettingsService.getByDocumentId.mockResolvedValue(null);
    const engine = createEngine([
      {
        name: 'noop',
        priority: 1,
        check: jest.fn(async () => null),
      },
    ]);

    const result = await engine.verify(ctx);

    expect(result).toMatchObject({
      accessible: false,
      code: AccessCode.SHARE_DISABLED,
    });
  });
});
