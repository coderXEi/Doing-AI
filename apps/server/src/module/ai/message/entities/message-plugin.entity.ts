// import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

// @Entity('ai_message_plugin', { comment: 'AI消息插件表 | AI Message Plugin Table' })
// @Index('ai_message_plugin_client_id_user_id_unique', ['clientId', 'userId'], { unique: true })
// @Index('ai_message_plugin_user_id_idx', ['userId'])
// export class MessagePluginEntity {
//   @PrimaryColumn({ type: 'text', name: 'id', comment: '消息ID | Message ID' })
//   id: string;

//   @Column({
//     type: 'text',
//     name: 'tool_call_id',
//     nullable: true,
//     comment: '工具调用ID | Tool Call ID',
//   })
//   toolCallId: string | null;

//   @Column({
//     type: 'text',
//     name: 'type',
//     default: 'default',
//     comment: '插件类型 | Plugin Type',
//   })
//   type: 'default' | 'markdown' | 'standalone' | 'builtin';

//   @Column({ type: 'text', name: 'api_name', nullable: true, comment: 'API名称 | API Name' })
//   apiName: string | null;

//   @Column({ type: 'text', name: 'arguments', nullable: true, comment: '参数 | Arguments' })
//   arguments: string | null;

//   @Column({ type: 'text', name: 'identifier', nullable: true, comment: '标识符 | Identifier' })
//   identifier: string | null;

//   @Column({ type: 'jsonb', name: 'state', nullable: true, comment: '状态 | State' })
//   state: Record<string, any> | null;

//   @Column({ type: 'jsonb', name: 'error', nullable: true, comment: '错误信息 | Error' })
//   error: Record<string, any> | null;

//   @Column({ type: 'text', name: 'client_id', nullable: true, comment: '客户端ID | Client ID' })
//   clientId: string | null;

//   @Column({ type: 'text', name: 'user_id', comment: '用户ID | User ID' })
//   userId: string;
// }
