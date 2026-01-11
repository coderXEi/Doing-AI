// import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

// @Entity('ai_message_query_chunk', { comment: 'AI消息查询块表 | AI Message Query Chunk Table' })
// @Index('ai_message_query_chunk_message_id_idx', ['messageId'])
// @Index('ai_message_query_chunk_query_id_idx', ['queryId'])
// @Index('ai_message_query_chunk_chunk_id_idx', ['chunkId'])
// @Index('ai_message_query_chunk_user_id_idx', ['userId'])
// export class MessageQueryChunkEntity {
//   @PrimaryColumn({ type: 'uuid', name: 'chunk_id', comment: '块ID | Chunk ID' })
//   chunkId: string;

//   @PrimaryColumn({ type: 'text', name: 'message_id', comment: '消息ID | Message ID' })
//   messageId: string;

//   @PrimaryColumn({ type: 'uuid', name: 'query_id', comment: '查询ID | Query ID' })
//   queryId: string;

//   @Column({
//     type: 'decimal',
//     precision: 6,
//     scale: 5,
//     name: 'similarity',
//     nullable: true,
//     comment: '相似度 | Similarity',
//   })
//   similarity: number | null;

//   @Column({ type: 'text', name: 'user_id', comment: '用户ID | User ID' })
//   userId: string;
// }
