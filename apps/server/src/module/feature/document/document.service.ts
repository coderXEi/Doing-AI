import { Repository, DataSource } from 'typeorm';
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { ResultData } from 'src/common/utils/result';
import {
  DocumentEntity,
  DocumentShareSettingsEntity,
  ShareScope,
} from './entities/document.entity';
import { DocumentBlockEntity } from './entities/document-block.entity';
import { ListDocumentDto } from './dto/index';

/**
 * 文档访问权限类型
 */
export enum DocumentPermission {
  /** 查看权限 */
  VIEW = 'view',
  /** 编辑权限 */
  EDIT = 'edit',
  /** 管理权限（包含删除、分享等） */
  MANAGE = 'manage',
}

/**
 * 权限检查结果
 */
export interface PermissionCheckResult {
  /** 是否有权限 */
  hasPermission: boolean;
  /** 文档信息（如果存在） */
  document?: DocumentEntity;
  /** 无权限原因 */
  reason?: string;
}

@Injectable()
export class DocumentService {
  constructor(
    @InjectRepository(DocumentEntity)
    private readonly documentRepo: Repository<DocumentEntity>,
    @InjectRepository(DocumentBlockEntity)
    private readonly blockRepo: Repository<DocumentBlockEntity>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * @description 检查用户是否有文档的指定权限
   * @descCN 验证用户对文档的访问权限
   * @param id - 文档ID
   * @param userId - 用户ID
   * @param permission - 需要的权限类型
   * @returns 权限检查结果
   */
  async _checkDocumentPermission(
    id: string,
    userId: string,
    permission: DocumentPermission = DocumentPermission.VIEW,
  ): Promise<PermissionCheckResult> {
    // 1. 查找文档
    const document = await this.documentRepo.findOne({
      where: { id },
      select: ['id', 'userId', 'title', 'delFlag'],
    });

    // 文档不存在
    if (!document) {
      return {
        hasPermission: false,
        reason: 'Document not found',
      };
    }

    // 文档已删除
    if (document.delFlag === '1') {
      return {
        hasPermission: false,
        document,
        reason: 'Document has been deleted',
      };
    }

    // 2. 检查权限
    // 目前使用简单的所有者模式：
    // - 所有者拥有所有权限
    // - 非所有者暂时没有任何权限（后续可扩展为分享、协作者等）
    const isOwner = document.userId === userId;

    if (isOwner) {
      return {
        hasPermission: true,
        document,
      };
    }

    // TODO: 后续可以在这里添加更多权限检查逻辑：
    // - 检查是否是协作者
    // - 检查是否有分享链接权限
    // - 检查是否是空间成员
    // - 检查是否有公开访问权限

    return {
      hasPermission: false,
      document,
      reason: 'User does not have permission to access this document',
    };
  }

  /**
   * @description 验证用户文档权限，无权限时抛出异常
   * @descCN 验证并在无权限时抛出 ForbiddenException
   * @param id - 文档ID
   * @param userId - 用户ID
   * @param permission - 需要的权限类型
   * @throws NotFoundException - 文档不存在
   * @throws ForbiddenException - 无权限访问
   * @returns 文档实体
   */
  async validateDocumentPermission(
    id: string,
    userId: string,
    permission: DocumentPermission = DocumentPermission.VIEW,
  ): Promise<DocumentEntity> {
    const result = await this._checkDocumentPermission(id, userId, permission);

    if (!result.document) {
      throw new NotFoundException('Document not found');
    }

    if (!result.hasPermission) {
      throw new ForbiddenException(result.reason || 'Access denied');
    }

    return result.document;
  }

  /**
   * @description
   * @param data
   * @returns
   */
  async createDocument(data: Partial<DocumentEntity>) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. 创建文档
      const doc = queryRunner.manager.create(DocumentEntity, data);
      const savedDoc = await queryRunner.manager.save(doc);

      // 2. 创建空的 block 记录
      const emptyBlock = queryRunner.manager.create(DocumentBlockEntity, {
        documentId: savedDoc.id,
        jsonContent: [],
        valueSize: 0,
        characterCount: 0,
        wordCount: 0,
        version: 1,
      });
      await queryRunner.manager.save(emptyBlock);

      // 注意：不创建 collaborate 记录，由 Hocuspocus 自动管理

      // 提交事务
      await queryRunner.commitTransaction();

      return ResultData.ok(savedDoc);
    } catch (error) {
      // 回滚事务
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      // 释放 queryRunner
      await queryRunner.release();
    }
  }

  /**
   * @description Find document by ID
   * @descCN 根据ID查找文档
   * @param id - Document ID
   * @returns Document data
   */
  async findDocumentById(id: string) {
    const doc = await this.documentRepo.findOne({ where: { id } });
    if (!doc) throw new NotFoundException('Document not found');
    return ResultData.ok(doc);
  }

  /**
   * @description 获取文档实体（内部使用）
   * @descCN 返回文档实体或 null，不抛出异常
   * @param id - Document ID
   */
  async findDocumentEntityById(id: string): Promise<DocumentEntity | null> {
    const doc = await this.documentRepo.findOne({ where: { id, delFlag: '0' } });
    console.log('document.userId:', doc?.userId);
    return doc;
  }

  /**
   * @description Get document list
   * @descCN 获取文档列表
   * @param query - Query parameters
   * @returns Paginated documents list
   */
  async findAll(query: ListDocumentDto) {
    const entity = this.documentRepo.createQueryBuilder('entity');
    entity.where('entity.delFlag = :delFlag', { delFlag: '0' });

    if (query.params?.beginTime && query.params?.endTime) {
      entity.andWhere('entity.createTime BETWEEN :start AND :end', {
        start: query.params.beginTime,
        end: query.params.endTime,
      });
    }

    entity.skip(query.pageSize * (query.pageNum - 1)).take(query.pageSize);
    const [list, total] = await entity.getManyAndCount();

    return ResultData.ok({ list, total });
  }

  /**
   * @description Find documents by owner
   * @descCN 根据所有者查找文档
   * @param userId - userId ID
   * @returns Documents list
   */
  async findAllByOwner(userId: string) {
    const docs = await this.documentRepo.find({ where: { userId, delFlag: '0' } });
    return ResultData.ok(docs);
  }

  /**
   * @description Update document metadata
   * @descCN 更新文档元数据
   * @param id - Document ID
   * @param data - Update data
   * @returns Updated document
   */
  async updateDocument(id: string, data: Partial<DocumentEntity>) {
    const { id: _id, pinned, ...rest } = data as any;

    // 处理置顶字段：如果 pinned 字段存在，自动更新 pinnedAt
    const update: any = { ...rest };
    if (pinned !== undefined) {
      update.pinned = pinned;
      update.pinnedAt = pinned ? new Date() : null;
    }

    const result = await this.documentRepo.update({ id }, update);
    if (result.affected === 0) throw new NotFoundException('Document not found');
    const updated = await this.documentRepo.findOne({ where: { id } });
    return ResultData.ok(updated);
  }

  /**
   * @description Soft delete document
   * @descCN 软删除文档（设置 delFlag = '1'）
   * @param id - Document ID
   * @returns Delete result
   */
  async deleteDocument(id: string) {
    const doc = await this.documentRepo.findOne({ where: { id } });
    if (!doc) {
      throw new NotFoundException('Document not found');
    }

    // 软删除：设置 delFlag = '1'
    const result = await this.documentRepo.update({ id }, { delFlag: '1' });

    return ResultData.ok(result);
  }

  /**
   * @description Restore deleted document
   * @descCN 恢复已删除的文档
   * @param id - Document ID
   * @returns Restore result
   */
  async restoreDocument(id: string) {
    const doc = await this.documentRepo.findOne({
      where: { id, delFlag: '1' },
    });
    if (!doc) {
      throw new NotFoundException('Deleted document not found');
    }

    const result = await this.documentRepo.update({ id }, { delFlag: '0' });

    return ResultData.ok(result);
  }

  /**
   * @description Permanent delete document
   * @descCN 永久删除文档（物理删除，包括所有关联数据）
   * @param id - Document ID
   * @returns Delete result
   */
  async permanentDeleteDocument(id: string) {
    const doc = await this.documentRepo.findOne({ where: { id } });
    if (!doc) {
      throw new NotFoundException('Document not found');
    }

    // 删除 block 数据
    await this.blockRepo.delete({ documentId: id });
    // 删除文档本身
    const result = await this.documentRepo.delete({ id });

    return ResultData.ok(result);
  }

  /**
   * @description Publish document - increment version
   * @descCN 发布文档 - 版本号 +1
   * @param id - Document ID
   * @returns Publish result
   */
  async publishDocument(id: string) {
    const doc = await this.documentRepo.findOne({
      where: { id, delFlag: '0' },
    });
    if (!doc) {
      throw new NotFoundException('document not found');
    }

    // 获取当前 block 内容
    const block = await this.blockRepo.findOne({
      where: { documentId: id },
      order: { version: 'DESC' },
    });

    // 更新文档版本
    const newVersion = doc.version + 1;
    await this.documentRepo.update({ id }, { version: newVersion });

    // 创建新版本的 block 快照
    if (block) {
      const publishedBlock = this.blockRepo.create({
        documentId: id,
        jsonContent: block.jsonContent,
        valueSize: block.valueSize,
        characterCount: block.characterCount,
        wordCount: block.wordCount,
        version: newVersion,
      });
      await this.blockRepo.save(publishedBlock);
    }

    return ResultData.ok({
      id,
      version: newVersion,
      publishedAt: new Date(),
    });
  }

  /**
   * @description Get deleted documents list
   * @descCN 获取已删除的文档列表
   * @param userId - userId ID
   * @returns Deleted documents list
   */
  async findDeletedDocuments(userId: string) {
    const docs = await this.documentRepo.find({
      where: { userId, delFlag: '1' },
    });
    return ResultData.ok(docs);
  }

  /**
   * @description Save document content in JSON format
   * @descCN 保存文档内容（JSON 格式）
   * @param id - Document ID
   * @param jsonContent - JSON content
   * @returns Save result
   */
  async saveDocumentContent(id: string, jsonContent: any) {
    const doc = await this.documentRepo.findOne({
      where: { id, delFlag: '0' },
    });
    if (!doc) {
      throw new NotFoundException('Document not found');
    }

    // 确保 jsonContent 是有效的 JSON
    const content = jsonContent || [];
    const jsonString = JSON.stringify(content);
    const characterCount = jsonString.length;
    const wordCount = jsonString.split(/\s+/).filter(Boolean).length;
    const valueSize = Buffer.byteLength(jsonString, 'utf8');

    // 查找现有 block 记录（创建文档时已初始化）
    const block = await this.blockRepo.findOne({
      where: { documentId: id },
      order: { version: 'DESC' },
    });

    if (!block) {
      throw new NotFoundException('Document block not found');
    }
    // 使用 update 直接更新数据库
    await this.blockRepo.update(
      { id: block.id },
      {
        jsonContent: content,
        valueSize,
        characterCount,
        wordCount,
      },
    );

    return ResultData.ok({
      id,
      blockId: block.id,
      characterCount,
      wordCount,
      savedAt: new Date(),
    });
  }

  /** 获取文档的 JSON 内容（由 Hocuspocus 双写存储） */
  async getDocumentContent(id: string) {
    const block = await this.blockRepo.findOne({
      where: { documentId: id },
      order: { version: 'DESC' },
    });
    return ResultData.ok(block?.jsonContent || null);
  }

  /**
   * @description Get pinned documents by owner
   * @descCN 获取用户的置顶文档
   * @param userId - User ID
   * @returns Pinned documents list
   */
  async findPinnedByOwner(userId: string) {
    const docs = await this.documentRepo.find({
      where: { userId, delFlag: '0', pinned: true },
      order: { pinnedAt: 'DESC' },
    });
    return ResultData.ok(docs);
  }

  /** 获取文档图谱（含 mention 链接） */
  // async graph() {
  //   const docs = await this.documentRepo.find({ where: { delFlag: '0' } });
  //   const result = [];

  //   for (const d of docs) {
  //     const block = await this.blockRepo.findOne({
  //       where: { documentId: d.documentId },
  //       order: { version: 'DESC' },
  //     });

  //     const links = block?.jsonContent ? yjsXmlMentionCollect(block.jsonContent) : [];
  //     result.push({ ...d, links });
  //   }

  //   return ResultData.ok(result);
  // }
}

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
