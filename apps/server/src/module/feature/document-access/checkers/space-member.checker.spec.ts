import { Repository } from 'typeorm';
import { SpaceMemberChecker } from './space-member.checker';
import { SpaceMemberEntity } from '../../spaces/entities/spaces-members.entity';
import {
  AccessCode,
  AccessContext,
  AccessGrantedVia,
  DocumentEntity,
  ShareSettingsEntity,
} from '../types';

describe('spaceMemberChecker', () => {
  let checker: SpaceMemberChecker;
  let spaceMemberRepo: jest.Mocked<Pick<Repository<SpaceMemberEntity>, 'findOne'>>;

  const ctx: AccessContext = {
    documentId: 'doc-1',
    userId: 'user-1',
    ip: '127.0.0.1',
    userAgent: 'jest',
  };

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

  const settings: ShareSettingsEntity = {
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

  beforeEach(() => {
    spaceMemberRepo = {
      findOne: jest.fn(),
    };
    checker = new SpaceMemberChecker(spaceMemberRepo as unknown as Repository<SpaceMemberEntity>);
  });

  it('grants access when the user is a member of the document space', async () => {
    spaceMemberRepo.findOne.mockResolvedValue({ id: 1 } as SpaceMemberEntity);

    const result = await checker.check(ctx, document, settings);

    expect(spaceMemberRepo.findOne).toHaveBeenCalledWith({
      where: { spaceId: 100, userId: 'user-1' },
      select: ['id'],
    });
    expect(result).toEqual({
      accessible: true,
      code: AccessCode.GRANTED,
      message: '绌洪棿鎴愬憳璁块棶閫氳繃',
      grantedVia: AccessGrantedVia.SPACE_MEMBER,
    });
  });

  it('returns null when the user is not a member of the document space', async () => {
    spaceMemberRepo.findOne.mockResolvedValue(null);

    await expect(checker.check(ctx, document, settings)).resolves.toBeNull();
  });

  it('skips the check when the share scope is not space_all', async () => {
    const result = await checker.check(ctx, document, {
      ...settings,
      shareScope: 'public_all',
    });

    expect(spaceMemberRepo.findOne).not.toHaveBeenCalled();
    expect(result).toBeNull();
  });
});
