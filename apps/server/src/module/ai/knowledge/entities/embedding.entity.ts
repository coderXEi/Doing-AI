import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ChunkEntity } from './content-chunk.entity';

@Entity('ai_embeddings', { comment: '向量嵌入表' })
export class EmbeddingEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  public id: number;

  @Column({ type: 'int', name: 'chunk_id', comment: '关联切片 ID' })
  public chunkId: number;

  @Column({
    type: 'varchar',
    length: 128,
    name: 'model',
    nullable: true,
    comment: '用于生成 embedding 的模型标识',
  })
  public model: string | null;

  @Column({
    type: 'varchar',
    length: 64,
    name: 'provider',
    nullable: true,
    comment: '生成者 (openai/anthropic/local)',
  })
  public provider: string | null;

  // pgvector 的 vector 类型在 TypeORM 中以 text 存储，SQL 层使用 ::vector 转换
  @Column({ type: 'text', name: 'embedding_vector', comment: '向量数据（SQL 层为 vector(1536)）' })
  public embeddingVector: string;

  @Column({ type: 'int', name: 'dim', default: 1536, comment: '向量维度' })
  public dim: number;

  @Column({ type: 'jsonb', name: 'metadata', nullable: true, comment: '元数据' })
  public metadata: Record<string, any> | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  public createdAt: Date;

  @ManyToOne(() => ChunkEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'chunk_id' })
  public chunk: ChunkEntity;
}
