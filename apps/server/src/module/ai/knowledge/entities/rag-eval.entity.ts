// import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
// import { KnowledgeBaseEntity } from './knowledge-base.entity';

// @Entity('ai_rag_eval', { comment: 'RAG 评估与审计表' })
// export class RagEvalEntity {
//   @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
//   public id: number;

//   @Column({ type: 'text', name: 'knowledge_base_id', nullable: true, comment: '触发检索的知识库 ID' })
//   public knowledgeBaseId: string | null;

//   @Column({ type: 'text', name: 'user_id', nullable: true, comment: '发起查询的用户 ID' })
//   public userId: string | null;

//   @Column({ type: 'text', name: 'query', nullable: true, comment: '用户原始查询文本' })
//   public query: string | null;

//   @Column({ type: 'jsonb', name: 'retrieved_chunks', nullable: true, comment: '检索到的 chunk 列表' })
//   public retrievedChunks: Record<string, any>[] | null;

//   @Column({ type: 'jsonb', name: 'response', nullable: true, comment: 'LLM 生成的回应' })
//   public response: Record<string, any> | null;

//   @Column({ type: 'numeric', name: 'score', nullable: true, comment: '评分' })
//   public score: number | null;

//   @Column({ type: 'jsonb', name: 'feedback', nullable: true, comment: '人工反馈/标注' })
//   public feedback: Record<string, any> | null;

//   @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
//   public createdAt: Date;

//   @ManyToOne(() => KnowledgeBaseEntity, { onDelete: 'SET NULL' })
//   @JoinColumn({ name: 'knowledge_base_id' })
//   public knowledgeBase: KnowledgeBaseEntity;
// }
