import { Injectable, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import {
  DocumentEntity,
  DocumentShareSettingsEntity,
  ShareScope,
} from 'src/module/feature/document/entities/document.entity';

@Injectable()
export class ShareSettingsService {
  constructor(
    @InjectRepository(DocumentEntity)
    private readonly documentRepo: Repository<DocumentEntity>,
    @InjectRepository(DocumentShareSettingsEntity)
    private readonly shareSettingsRepo: Repository<DocumentShareSettingsEntity>,
  ) {}

  private readonly dummyPasswordHash = '$2a$12$C6UzMDM.H6dfI/f/IKcEe.Ow1h9n3rg4PLH8q5sZxV9vG2rY.';

  private async ensureDocument(documentId: string, userId?: string) {
    const document = await this.documentRepo.findOne({
      where: { id: documentId, delFlag: '0' } as any,
      select: ['id', 'userId'],
    });
    if (!document) {
      throw new BadRequestException('Document not found');
    }
    if (userId && document.userId !== userId) {
      throw new ForbiddenException('Forbidden');
    }
    return document;
  }

  async getByDocumentId(documentId: string) {
    return this.shareSettingsRepo.findOne({ where: { documentId } });
  }

  async getOrCreate(documentId: string, userId?: string) {
    await this.ensureDocument(documentId, userId);
    const existing = await this.getByDocumentId(documentId);
    if (existing) return existing;
    const created = this.shareSettingsRepo.create({
      documentId,
      createdBy: userId ?? null,
    });
    return this.shareSettingsRepo.save(created);
  }

  async setPassword(documentId: string, password: string, hint?: string, userId?: string) {
    const settings = await this.getOrCreate(documentId, userId);
    settings.passwordHash = await bcrypt.hash(password, 12);
    settings.passwordHint = hint ?? null;
    return this.shareSettingsRepo.save(settings);
  }

  async removePassword(documentId: string, userId?: string) {
    const settings = await this.getOrCreate(documentId, userId);
    settings.passwordHash = null;
    settings.passwordHint = null;
    return this.shareSettingsRepo.save(settings);
  }

  async verifyPassword(documentId: string, inputPassword: string): Promise<boolean> {
    const settings = await this.getByDocumentId(documentId);
    const passwordHash = settings?.passwordHash ?? this.dummyPasswordHash;
    const matched = await bcrypt.compare(inputPassword, passwordHash);
    return settings?.passwordHash ? matched : false;
  }

  async updateShareScope(documentId: string, scope: ShareScope, userId?: string) {
    if (!Object.values(ShareScope).includes(scope)) {
      throw new BadRequestException('Invalid share scope');
    }
    const settings = await this.getOrCreate(documentId, userId);
    settings.shareScope = scope;
    return this.shareSettingsRepo.save(settings);
  }

  async togglePublicShare(documentId: string, isPublic: boolean, userId?: string) {
    const settings = await this.getOrCreate(documentId, userId);
    settings.isPublic = isPublic;
    return this.shareSettingsRepo.save(settings);
  }
}
