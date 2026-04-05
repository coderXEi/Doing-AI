import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { ShareSettingsService } from './share-settings.service';
import {
  DocumentEntity,
  DocumentShareSettingsEntity,
  ShareScope,
} from 'src/module/feature/document/entities/document.entity';

jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('shareSettingsService', () => {
  let service: ShareSettingsService;
  let documentRepo: jest.Mocked<Pick<Repository<DocumentEntity>, 'findOne'>>;
  let shareSettingsRepo: jest.Mocked<
    Pick<Repository<DocumentShareSettingsEntity>, 'findOne' | 'create' | 'save'>
  >;

  beforeEach(() => {
    documentRepo = {
      findOne: jest.fn(),
    };
    shareSettingsRepo = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };

    service = new ShareSettingsService(
      documentRepo as unknown as Repository<DocumentEntity>,
      shareSettingsRepo as unknown as Repository<DocumentShareSettingsEntity>,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('creates settings on first write and stores a hashed password', async () => {
    documentRepo.findOne.mockResolvedValue({ id: 'doc-1', userId: 'owner-1' } as DocumentEntity);
    shareSettingsRepo.findOne.mockResolvedValueOnce(null);
    shareSettingsRepo.create.mockReturnValue({
      documentId: 'doc-1',
      createdBy: 'owner-1',
    } as DocumentShareSettingsEntity);
    shareSettingsRepo.save.mockImplementation(
      async (value) => value as DocumentShareSettingsEntity,
    );
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');

    const result = await service.setPassword('doc-1', 'secret123', 'hint', 'owner-1');

    expect(shareSettingsRepo.create).toHaveBeenCalledWith({
      documentId: 'doc-1',
      createdBy: 'owner-1',
    });
    expect(result.passwordHash).toBe('hashed-password');
    expect(result.passwordHint).toBe('hint');
  });

  it('returns false when verifying a password for a document without password protection', async () => {
    shareSettingsRepo.findOne.mockResolvedValue(null);
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);

    const result = await service.verifyPassword('doc-1', 'secret123');

    expect(result).toBe(false);
    expect(bcrypt.compare).toHaveBeenCalled();
  });

  it('rejects invalid share scopes', async () => {
    await expect(
      service.updateShareScope('doc-1', 'invalid_scope' as ShareScope, 'owner-1'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects non-owner updates before mutating share settings', async () => {
    documentRepo.findOne.mockResolvedValue({ id: 'doc-1', userId: 'owner-1' } as DocumentEntity);

    await expect(service.removePassword('doc-1', 'user-2')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(shareSettingsRepo.save).not.toHaveBeenCalled();
  });
});
