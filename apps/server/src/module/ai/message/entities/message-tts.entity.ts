// import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

// @Entity('ai_message_tts', { comment: 'AI消息TTS表 | AI Message TTS Table' })
// @Index('ai_message_tts_client_id_user_id_unique', ['clientId', 'userId'], { unique: true })
// @Index('ai_message_tts_user_id_idx', ['userId'])
// @Index('ai_message_tts_file_id_idx', ['fileId'])
// export class MessageTTSEntity {
//   @PrimaryColumn({ type: 'text', name: 'id', comment: '消息ID | Message ID' })
//   id: string;

//   @Column({ type: 'text', name: 'content_md5', nullable: true, comment: '内容MD5 | Content MD5' })
//   contentMd5: string | null;

//   @Column({ type: 'text', name: 'file_id', nullable: true, comment: '文件ID | File ID' })
//   fileId: string | null;

//   @Column({ type: 'text', name: 'voice', nullable: true, comment: '声音 | Voice' })
//   voice: string | null;

//   @Column({ type: 'text', name: 'client_id', nullable: true, comment: '客户端ID | Client ID' })
//   clientId: string | null;

//   @Column({ type: 'text', name: 'user_id', comment: '用户ID | User ID' })
//   userId: string;
// }
