import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';
import { BaseEntity } from 'src/common/entities/base';

@Entity('ai_embedding', { comment: 'AI向量嵌入表 | AI Embeddings Table' })
export class EmbeddingEntity extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id', comment: '主键ID | Primary Key ID' })
  public id: number;

  @Column({ type: 'int', name: 'chunk_id', comment: '切片ID | Chunk ID' })
  public chunkId: number;

  @Column({
    type: 'varchar',
    length: 128,
    name: 'model',
    nullable: true,
    comment: '模型 | Model',
  })
  public model: string | null;

  @Column({
    type: 'varchar',
    length: 64,
    name: 'provider',
    nullable: true,
    comment: '提供商 | Provider',
  })
  public provider: string | null;

  @Column({ type: 'text', name: 'embedding_vector', comment: '向量数据 | Embedding Vector' })
  public embeddingVector: string;

  @Column({ type: 'int', name: 'dim', default: 1536, comment: '向量维度 | Vector Dimension' })
  public dim: number;

  @Column({ type: 'jsonb', name: 'metadata', nullable: true, comment: '元数据 | Metadata' })
  public metadata: Record<string, any> | null;
}
