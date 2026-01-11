import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn, Index } from 'typeorm';
import { BaseEntity } from 'src/common/entities/base';

@Entity('feat_document_block', { comment: '功能文档内容块表 | Feature Document Block Table' })
@Index(['documentId'])
export class DocumentBlockEntity extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id', comment: '内容块ID | Block ID' })
  public id: number;

  @Column({ type: 'varchar', name: 'document_id', comment: '文档ID | Document ID' })
  public documentId: string;

  @Column({
    type: 'jsonb',
    name: 'json_content',
    comment: 'JSON内容 | JSON Content',
    nullable: true,
  })
  public jsonContent: any;

  @Column({ type: 'int', name: 'value_size', comment: '内容大小 | Content Size' })
  public valueSize: number;

  @Column({
    type: 'int',
    name: 'character_count',
    comment: '字符数 | Character Count',
    nullable: true,
  })
  public characterCount: number;

  @Column({ type: 'int', name: 'word_count', comment: '单词数 | Word Count', nullable: true })
  public wordCount: number;

  @Column({ type: 'int', default: 1, comment: '版本 | Version' })
  public version: number;
}
