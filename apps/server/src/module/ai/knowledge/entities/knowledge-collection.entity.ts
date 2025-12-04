import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { DocumentChunkEntity } from '../entities/document-chunk.entity';

@Entity('ai_knowledge_collections', { comment: '知识库集合表' })
export class KnowledgeCollectionEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  public id: number;

  @Column({ type: 'text', name: 'name', comment: '知识库名称' })
  public name: string;

  @Column({ type: 'text', name: 'description', nullable: true, comment: '可选描述' })
  public description: string | null;

  @Column({ type: 'text', name: 'user_id', comment: '所属用户 ID' })
  public userId: string;

  @Column({ type: 'varchar', length: 50, name: 'embedding_model', nullable: true, comment: '向量模型标识（如 text-embedding-3-small）' })
  public embeddingModel: string | null;

  @Column({ type: 'int', name: 'embedding_dimensions', default: 1536, comment: '向量维度' })
  public embeddingDimensions: number;

  @Column({ type: 'jsonb', name: 'metadata', nullable: true, comment: '额外元数据' })
  public metadata: Record<string, any> | null;

  @Column({ type: 'boolean', name: 'is_public', default: false, comment: '是否公开' })
  public isPublic: boolean;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  public createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  public updatedAt: Date;

  @OneToMany(() => DocumentChunkEntity, (chunk) => chunk.collection)
  public chunks: DocumentChunkEntity[];
}
