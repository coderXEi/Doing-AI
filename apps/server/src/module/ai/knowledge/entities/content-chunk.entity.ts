import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';
import { BaseEntity } from 'src/common/entities/base';

@Entity('ai_content_chunk', { comment: 'AI内容切片表 | AI Content Chunks Table' })
export class ChunkEntity extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id', comment: '主键ID | Primary Key ID' })
  public id: number;

  @Column({ type: 'int', name: 'document_id', nullable: true, comment: '文档ID | Document ID' })
  public documentId: number | null;

  @Column({ type: 'int', name: 'chunk_index', comment: '切片索引 | Chunk Index' })
  public chunkIndex: number;

  @Column({ type: 'text', name: 'text', comment: '切片内容 | Chunk Content' })
  public text: string;

  @Column({ type: 'int', name: 'token_count', default: 0, comment: 'Token数量 | Token Count' })
  public tokenCount: number;

  @Column({
    type: 'jsonb',
    name: 'metadata',
    nullable: true,
    comment: '元数据 | Metadata',
  })
  public metadata: Record<string, any> | null;
}
