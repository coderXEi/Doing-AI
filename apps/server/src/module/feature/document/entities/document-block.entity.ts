import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn, Index } from 'typeorm';
import { BaseEntity } from 'src/common/entities/base';

/** Persistence layer */
@Entity('feat_document_block', { comment: '文档内容表' })
@Index(['documentId'])
export class DocumentBlockEntity extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id', comment: '内容块ID' })
  public id: number;

  @Column({ type: 'varchar', name: 'document_id', comment: '所属文档ID' })
  public documentId: string;

  @Column({ type: 'jsonb', name: 'json_content', comment: '内容JSON格式', nullable: true })
  public jsonContent: any;

  @Column({ type: 'int', name: 'value_size', comment: '内容大小' })
  public valueSize: number;

  @Column({ type: 'int', name: 'character_count', comment: '字符数', nullable: true })
  public characterCount: number;

  @Column({ type: 'int', name: 'word_count', comment: '单词数', nullable: true })
  public wordCount: number;

  @Column({ type: 'int', default: 1, comment: '版本' })
  public version: number;
}
