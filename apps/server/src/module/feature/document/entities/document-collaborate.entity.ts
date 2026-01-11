import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn, Index } from 'typeorm';
import { BaseEntity } from 'src/common/entities/base';

@Entity('feat_document_collaborate', {
  comment: '功能文档协同表 | Feature Document Collaboration Table',
})
@Index(['documentId'])
export class DocumentCollaborateEntity extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id', comment: '协同ID | Collaboration ID' })
  public id: number;

  @Column({ type: 'varchar', name: 'document_id', comment: '文档ID | Document ID' })
  public documentId: string;

  @Column({
    type: 'bytea',
    name: 'value',
    comment: '协同数据 | Collaboration Data',
    nullable: true,
  })
  public value: Buffer;

  @Column({ type: 'int', name: 'value_size', comment: '数据大小 | Data Size', default: 0 })
  public valueSize: number;

  @Column({ type: 'int', name: 'version', comment: '版本号 | Version Number', default: 1 })
  public version: number;
}
