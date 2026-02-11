import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import {
  DocumentShareSettingsEntity,
  ShareScope,
} from 'src/module/feature/document/entities/document.entity';

@Injectable()
export class ShareSettingsService {
  constructor(
    @InjectRepository(DocumentShareSettingsEntity)
    private readonly shareSettingsRepo: Repository<DocumentShareSettingsEntity>,
  ) {}

  async getByDocumentId(documentId: string) {
    return this.shareSettingsRepo.findOne({ where: { documentId } });
  }

  async getOrCreate(documentId: string, userId?: string) {
    const existing = await this.getByDocumentId(documentId);
    if (existing) return existing;
    const created = this.shareSettingsRepo.create({
      documentId,
      createdBy: userId ?? null,
    });
    return this.shareSettingsRepo.save(created);
  }

  async setPassword(documentId: string, password: string, hint?: string) {
    const settings = await this.getOrCreate(documentId);
    settings.passwordHash = await bcrypt.hash(password, 12);
    settings.passwordHint = hint ?? null;
    return this.shareSettingsRepo.save(settings);
  }

  async removePassword(documentId: string) {
    const settings = await this.getOrCreate(documentId);
    settings.passwordHash = null;
    settings.passwordHint = null;
    return this.shareSettingsRepo.save(settings);
  }

  async verifyPassword(documentId: string, inputPassword: string): Promise<boolean> {
    const settings = await this.getByDocumentId(documentId);
    if (!settings?.passwordHash) return false;
    return bcrypt.compare(inputPassword, settings.passwordHash);
  }

  async updateShareScope(documentId: string, scope: ShareScope) {
    if (!Object.values(ShareScope).includes(scope)) {
      throw new BadRequestException('Invalid share scope');
    }
    const settings = await this.getOrCreate(documentId);
    settings.shareScope = scope;
    return this.shareSettingsRepo.save(settings);
  }

  async togglePublicShare(documentId: string, isPublic: boolean) {
    const settings = await this.getOrCreate(documentId);
    settings.isPublic = isPublic;
    return this.shareSettingsRepo.save(settings);
  }
}
