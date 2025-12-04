import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn, Index } from 'typeorm';
import { BaseEntity } from 'src/common/entities/base';

@Entity('feat_document_collaborate', { comment: '文档协同数据表' })
@Index(['documentId'])
export class DocumentCollaborateEntity extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id', comment: '协同块ID' })
  public id: number;

  @Column({ type: 'varchar', name: 'document_id', comment: '所属文档ID' })
  public documentId: string;

  @Column({ type: 'bytea', name: 'value', comment: '协同二进制数据', nullable: true })
  public value: Buffer;

  @Column({ type: 'int', name: 'value_size', comment: '数据大小', default: 0 })
  public valueSize: number;

  @Column({ type: 'int', name: 'version', comment: '版本号', default: 1 })
  public version: number;
}
