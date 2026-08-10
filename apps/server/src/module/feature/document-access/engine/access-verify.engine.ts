/**
 * 模块说明：文档访问验证责任链引擎。
 */

import { Inject, Injectable, Logger } from '@nestjs/common';
import { DocumentService } from 'src/module/feature/document/document.service';
import { ShareSettingsService } from '../services/share-settings.service';
import {
  AccessChecker,
  AccessCode,
  AccessContext,
  AccessDocumentData,
  AccessVerifyInternalResponse,
  DocumentEntity,
  ShareSettingsEntity,
} from '../types';
import {
  DocumentEntity as OrmDocumentEntity,
  ShareScope,
} from 'src/module/feature/document/entities/document.entity';

/**
 * 检查器注入标识
 */
export const ACCESS_CHECKERS = 'ACCESS_CHECKERS';

/**
 * 文档访问验证引擎
 */
@Injectable()
export class AccessVerifyEngine {
  private readonly logger = new Logger(AccessVerifyEngine.name);
  private readonly sortedCheckers: AccessChecker[];

  constructor(
    private readonly documentService: DocumentService,
    private readonly shareSettingsService: ShareSettingsService,
    @Inject(ACCESS_CHECKERS) checkers: AccessChecker[],
  ) {
    this.sortedCheckers = [...checkers].sort((a, b) => a.priority - b.priority);
  }

  /**
   * 执行责任链校验
   * @param ctx 验证上下文
   */
  async verify(ctx: AccessContext): Promise<AccessVerifyInternalResponse> {
    this.logger.log(`Access verify context: documentId=${ctx.documentId}, userId=${ctx.userId}`);
    const documentEntity = await this.documentService.findDocumentById(ctx.documentId);
    if (!documentEntity) {
      return {
        accessible: false,
        code: AccessCode.NOT_FOUND,
        message: '文档不存在',
      };
    }
    // 获取分享设置
    const settingsEntity = await this.shareSettingsService.getByDocumentId(ctx.documentId);
    const document = this.mapDocumentEntity(documentEntity.data);
    const settings = this.mapShareSettingsEntity(documentEntity.data, settingsEntity || null);
    //  由于for of语言层面的迭代 await 会正确暂停循环体，串行执行检查
    for (const checker of this.sortedCheckers) {
      const result = await checker.check(ctx, document, settings);
      if (result) {
        const finalResult = this.attachDocumentIfNeeded(result, document);
        this.logger.log(`Access decided by ${checker.name}`);
        return finalResult;
      }
    }

    this.logger.log('Access decided by default: SHARE_DISABLED');
    return {
      accessible: false,
      code: AccessCode.SHARE_DISABLED,
      message: '分享已关闭',
    };
  }

  /**
   * 将数据库实体映射为检查器所需结构
   * @param doc 文档实体
   */
  private mapDocumentEntity(doc: OrmDocumentEntity): DocumentEntity {
    return {
      id: doc.id,
      title: doc.title,
      content: null,
      icon: doc.icon ?? undefined,
      coverImage: undefined,
      createdBy: doc.userId,
      spaceId: doc.rootSpaceId ? String(doc.rootSpaceId) : undefined,
      updatedAt: doc.updateTime,
      author: {
        id: doc.userId,
        name: doc.createBy || '',
        avatar: undefined,
      },
    };
  }

  /**
   * 将分享设置映射为检查器所需结构
   * @param doc 文档实体
   * @param settings 分享设置实体
   */
  private mapShareSettingsEntity(
    doc: OrmDocumentEntity,
    settings: {
      documentId: string;
      isPublic: boolean;
      shareScope: ShareScope;
      passwordHash: string | null;
      passwordHint: string | null;
      createdAt: Date;
      updatedAt: Date;
      createdBy: string | null;
    } | null,
  ): ShareSettingsEntity {
    if (!settings) {
      // 明确表示分享设置不存在
      return {
        exists: false,
        id: doc.id,
        documentId: doc.id,
        isPublic: false,
        shareScope: ShareScope.SPACE_ALL,
        passwordHash: null,
        passwordHint: null,
        createdAt: null,
        updatedAt: null,
        createdBy: null,
      };
    }
    // 分享设置存在，返回实际值
    return {
      exists: true,
      id: settings.documentId,
      documentId: settings.documentId,
      isPublic: settings.isPublic,
      shareScope: settings.shareScope,
      passwordHash: settings.passwordHash,
      passwordHint: settings.passwordHint,
      createdAt: settings.createdAt,
      updatedAt: settings.updatedAt,
      createdBy: settings.createdBy,
    };
  }

  /**
   * 为成功结果附带文档数据
   * @param result 验证结果
   * @param document 文档数据
   */
  private attachDocumentIfNeeded(
    result: AccessVerifyInternalResponse,
    document: DocumentEntity,
  ): AccessVerifyInternalResponse {
    if (!result.document && result.code === AccessCode.GRANTED) {
      return {
        ...result,
        document: this.buildDocumentData(document),
      };
    }
    return result;
  }

  /**
   * 构建返回给前端的文档数据
   * @param doc 文档数据
   */
  private buildDocumentData(doc: DocumentEntity): AccessDocumentData {
    return {
      id: doc.id,
      title: doc.title,
      content: doc.content,
      icon: doc.icon,
      coverImage: doc.coverImage,
      updatedAt: doc.updatedAt.toISOString(),
      author: {
        id: doc.author.id,
        name: doc.author.name,
        avatar: doc.author.avatar,
      },
    };
  }
}
