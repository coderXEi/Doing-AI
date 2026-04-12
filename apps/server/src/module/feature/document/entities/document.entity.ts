import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { BaseEntity } from 'src/common/entities/base';

export enum DocumentType {
  FILE = 'file',
  FOLDER = 'folder',
}

@Entity('feat_document', { comment: '功能文档表 | Feature Document Table' })
export class DocumentEntity extends BaseEntity {
  @PrimaryGeneratedColumn({ comment: '主键ID | Primary Key ID' })
  id: number;

  @Column({ type: 'varchar', name: 'document_id', comment: '文档ID | Document ID', unique: true })
  public documentId: string;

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

  @Column({ type: 'int', name: 'owner_id', comment: '所有者ID | Owner ID' })
  public ownerId: number;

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
}
