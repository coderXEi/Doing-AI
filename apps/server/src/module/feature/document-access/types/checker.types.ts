/**
 * 模块说明：责任链检查器类型定义。
 */

import { AccessContext, AccessVerifyInternalResponse } from './access.types';

/**
 * 数据库查询出的文档实体
 */
export interface DocumentEntity {
  /** 文档 ID */
  id: string;
  /** 文档标题 */
  title: string;
  /** 文档内容 */
  content: unknown;
  /** 文档图标 */
  icon?: string;
  /** 文档封面 */
  coverImage?: string;
  /** 创建者 ID */
  createdBy: string;
  /** 空间 ID */
  spaceId?: string;
  /** 更新时间 */
  updatedAt: Date;
  /** 作者信息 */
  author: {
    /** 作者 ID */
    id: string;
    /** 作者名称 */
    name: string;
    /** 作者头像 */
    avatar?: string;
  };
}

/**
 * 数据库查询出的分享设置实体
 */
export interface ShareSettingsEntity {
  /** 分享设置是否存在 */
  exists: boolean;
  /** 记录 ID */
  id: string;
  /** 文档 ID */
  documentId: string;
  /** 是否公开 */
  isPublic: boolean;
  /** 分享范围 */
  shareScope: 'space_all' | 'public_all';
  /** 密码哈希 */
  passwordHash: string | null;
  /** 密码提示 */
  passwordHint: string | null;
  /** 创建时间 */
  createdAt: Date | null;
  /** 更新时间 */
  updatedAt: Date | null;
  /** 创建者 ID */
  createdBy: string | null;
}

/**
 * 责任链检查器接口
 */
export interface AccessChecker {
  /** 优先级（越小越先执行） */
  readonly priority: number;
  /** 检查器名称 */
  readonly name: string;
  /**
   * 检查访问权限
   * @param ctx 验证上下文
   * @param document 文档数据
   * @param settings 分享设置
   */
  check: (
    ctx: AccessContext,
    document: DocumentEntity,
    settings: ShareSettingsEntity,
  ) => Promise<AccessVerifyInternalResponse | null>;
}
