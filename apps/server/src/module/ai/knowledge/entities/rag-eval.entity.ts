// import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

// @Entity('ai_rag_eval', { comment: 'AI RAG评估表 | AI RAG Evaluation Table' })
// export class RagEvalEntity {
//   @PrimaryGeneratedColumn({ type: 'int', name: 'id', comment: '主键ID | Primary Key ID' })
//   public id: number;

//   @Column({
//     type: 'text',
//     name: 'knowledge_base_id',
//     nullable: true,
//     comment: '知识库ID | Knowledge Base ID',
//   })
//   public knowledgeBaseId: string | null;

//   @Column({ type: 'text', name: 'user_id', nullable: true, comment: '用户ID | User ID' })
//   public userId: string | null;

//   @Column({ type: 'text', name: 'query', nullable: true, comment: '查询文本 | Query Text' })
//   public query: string | null;

//   @Column({
//     type: 'jsonb',
//     name: 'retrieved_chunks',
//     nullable: true,
//     comment: '检索切片 | Retrieved Chunks',
//   })
//   public retrievedChunks: Record<string, any>[] | null;

//   @Column({
//     type: 'jsonb',
//     name: 'response',
//     nullable: true,
//     comment: '响应内容 | Response Content',
//   })
//   public response: Record<string, any> | null;

//   @Column({ type: 'numeric', name: 'score', nullable: true, comment: '评分 | Score' })
//   public score: number | null;

//   @Column({ type: 'jsonb', name: 'feedback', nullable: true, comment: '反馈 | Feedback' })
//   public feedback: Record<string, any> | null;

//   @CreateDateColumn({ type: 'timestamptz', name: 'created_at', comment: '创建时间 | Created At' })
//   public createTime: Date;
// }
