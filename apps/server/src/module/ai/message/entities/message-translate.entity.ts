// import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

// @Entity('ai_message_translate', { comment: 'AI消息翻译表 | AI Message Translate Table' })
// @Index('ai_message_translate_client_id_user_id_unique', ['clientId', 'userId'], { unique: true })
// @Index('ai_message_translate_user_id_idx', ['userId'])
// export class MessageTranslateEntity {
//   @PrimaryColumn({ type: 'text', name: 'id', comment: '消息ID | Message ID' })
//   id: string;

//   @Column({
//     type: 'text',
//     name: 'content',
//     nullable: true,
//     comment: '翻译内容 | Translated Content',
//   })
//   content: string | null;

//   @Column({ type: 'text', name: 'from', nullable: true, comment: '源语言 | From Language' })
//   from: string | null;

//   @Column({ type: 'text', name: 'to', nullable: true, comment: '目标语言 | To Language' })
//   to: string | null;

//   @Column({ type: 'text', name: 'client_id', nullable: true, comment: '客户端ID | Client ID' })
//   clientId: string | null;

//   @Column({ type: 'text', name: 'user_id', comment: '用户ID | User ID' })
//   userId: string;
// }
