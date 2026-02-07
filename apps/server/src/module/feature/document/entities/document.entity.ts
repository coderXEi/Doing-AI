import { Entity, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { BasePrimaryUidEntity } from 'src/common/entities/base';

export enum DocumentType {
  FILE = 'file',
  FOLDER = 'folder',
}

export enum ShareScope {
  SPACE_ALL = 'space_all',
  PUBLIC_ALL = 'public_all',
}

@Entity('feat_document', { comment: '功能文档表 | Feature Document Table' })
export class DocumentEntity extends BasePrimaryUidEntity {
  @Column({ type: 'varchar', length: 255, name: 'title', comment: '文档标题 | Document Title' })
  public title: string;

  @Column({
    type: 'enum',
    enum: DocumentType,
    default: DocumentType.FILE,
    comment: '文档类型 | Document Type',
    enumName: 'document_type_enum',
  })
  public type: DocumentType;

  @Column({ type: 'varchar', length: 36, name: 'user_id', comment: '用户所有者ID | User ID' })
  public userId: string;

  @Column({
    type: 'int',
    name: 'parent_id',
    comment: '父文档ID | Parent Document ID',
    nullable: true,
  })
  public parentId: number;

  @Column('simple-array', {
    name: 'children',
    comment: '子文档ID | Children Document IDs',
    nullable: true,
  })
  public children: number[];

  @Column({
    type: 'varchar',
    length: 255,
    name: 'icon',
    comment: '文档图标 | Document Icon',
    nullable: true,
  })
  public icon: string;

  @Column({
    type: 'int',
    name: 'root_space_id',
    comment: '根空间ID | Root Space ID',
    nullable: true,
  })
  public rootSpaceId: number;

  @Column({ type: 'int', default: 0, comment: '排序 | Sort Order', name: 'sort_order' })
  public sortOrder: number;

  @Column({ type: 'int', default: 1, comment: '版本 | Version' })
  public version: number;

  @Column('simple-array', {
    name: 'version_history_ids',
    comment: '版本历史ID | Version History IDs',
    nullable: true,
  })
  public versionHistoryIds: number[];

  @Column({
    type: 'timestamp',
    name: 'last_viewed',
    comment: '最后查看时间 | Last Viewed',
    nullable: true,
  })
  public lastViewed: Date;

  @Column({
    type: 'boolean',
    name: 'pinned',
    comment: '是否置顶 | Pinned',
    default: false,
  })
  public pinned: boolean;

  @Column({
    type: 'timestamp',
    name: 'pinned_at',
    comment: '置顶时间 | Pinned At',
    nullable: true,
  })
  public pinnedAt: Date;
}

@Entity('document_share_settings')
export class DocumentShareSettingsEntity {
  @Column({ type: 'uuid', name: 'document_id', primary: true })
  public documentId: string;

  @Column({ type: 'boolean', name: 'is_public', default: false })
  public isPublic: boolean;

  @Column({
    type: 'varchar',
    name: 'share_scope',
    length: 20,
    default: ShareScope.SPACE_ALL,
  })
  public shareScope: ShareScope;

  @Column({ type: 'varchar', name: 'password_hash', length: 255, nullable: true })
  public passwordHash: string | null;

  @Column({ type: 'varchar', name: 'password_hint', length: 100, nullable: true })
  public passwordHint: string | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at', default: () => 'now()' })
  public createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at', default: () => 'now()' })
  public updatedAt: Date;

  @Column({ type: 'varchar', name: 'created_by', length: 64, nullable: true })
  public createdBy: string | null;
}
