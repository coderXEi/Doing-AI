// import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

// @Entity('ai_message_queries', { comment: 'AI消息查询表 | AI Message Queries Table' })
// @Index('ai_message_queries_client_id_user_id_unique', ['clientId', 'userId'], { unique: true })
// @Index('ai_message_queries_message_id_idx', ['messageId'])
// @Index('ai_message_queries_user_id_idx', ['userId'])
// @Index('ai_message_queries_embeddings_id_idx', ['embeddingsId'])
// export class MessageQueryEntity {
//   @PrimaryGeneratedColumn('uuid', { name: 'id', comment: '查询ID | Query ID' })
//   id: string;

//   @Column({ type: 'text', name: 'message_id', comment: '消息ID | Message ID' })
//   messageId: string;

//   @Column({
//     type: 'text',
//     name: 'rewrite_query',
//     nullable: true,
//     comment: '重写查询 | Rewrite Query',
//   })
//   rewriteQuery: string | null;

//   @Column({ type: 'text', name: 'user_query', nullable: true, comment: '用户查询 | User Query' })
//   userQuery: string | null;

//   @Column({ type: 'text', name: 'client_id', nullable: true, comment: '客户端ID | Client ID' })
//   clientId: string | null;

//   @Column({ type: 'text', name: 'user_id', comment: '用户ID | User ID' })
//   userId: string;

//   @Column({
//     type: 'uuid',
//     name: 'embeddings_id',
//     nullable: true,
//     comment: '嵌入向量ID | Embeddings ID',
//   })
//   embeddingsId: string | null;
// }
