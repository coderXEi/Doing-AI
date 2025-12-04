import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { KnowledgeCollectionEntity } from './knowledge-collection.entity';

@Entity('ai_knowledge_chunks', { comment: '文档切片向量表' })
export class DocumentChunkEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  public id: number;

  @Column({ type: 'int', name: 'collection_id', comment: '所属知识库 ID' })
  public collectionId: number;

  @Column({ type: 'int', name: 'document_id', nullable: true, comment: '关联文档 ID（可选，若绑定已有文档）' })
  public documentId: number | null;

  @Column({ type: 'int', name: 'chunk_index', comment: 'chunk 序号' })
  public chunkIndex: number;

  @Column({ type: 'text', name: 'content', comment: 'chunk 文本' })
  public content: string;

  // pgvector 类型字段，TypeORM 不原生支持 vector，用 text 存储并在 SQL 层操作
  // 实际使用时需要确保数据库启用了 pgvector 扩展
  @Column({ type: 'text', name: 'embedding', comment: '向量字段（以文本形式存储，实际为 vector 类型）' })
  public embedding: string;

  @Column({ type: 'jsonb', name: 'metadata', nullable: true, comment: '可选：存储标签、来源、额外信息' })
  public metadata: Record<string, any> | null;

  @Column({ type: 'text', name: 'source_type', nullable: true, comment: '来源类型：file/url/text' })
  public sourceType: string | null;

  @Column({ type: 'text', name: 'source_name', nullable: true, comment: '来源名称（如文件名）' })
  public sourceName: string | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  public createdAt: Date;

  @ManyToOne(() => KnowledgeCollectionEntity, (collection) => collection.chunks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'collection_id' })
  public collection: KnowledgeCollectionEntity;
}
