import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { BaseEntity } from 'src/common/entities/base';

export interface ChatGroupConfig {
  allowDM?: boolean;
  enableSupervisor?: boolean;
  maxResponseInRow?: number;
  orchestratorModel?: string;
  orchestratorProvider?: string;
  responseOrder?: 'sequential' | 'natural';
  responseSpeed?: 'slow' | 'medium' | 'fast';
  revealDM?: boolean;
  scene: 'casual' | 'productive';
  systemPrompt?: string;
  isDefault?: boolean;
  avatar?: string;
}

export enum CHAT_SOURCE {
  BUILTIN = 'builtin',
  CUSTOM = 'custom', // 自定义创建
  AGENT = 'agent', // 插件市场
}

/**
 * Chat groups table for multi-agent conversations
 * Allows multiple agents to participate in a single chat session
 */
@Entity('ai_chat', { comment: 'AI 聊天表 | AI Chat Groups Table' })
export class ChatEntity extends BaseEntity {
  @PrimaryColumn({ type: 'text', name: 'id', comment: 'Chat Group ID | 聊天ID' })
  id: string;

  @Column({ type: 'text', name: 'title', nullable: true, comment: 'Chat Group Title | 聊天标题' })
  title: string | null;

  @Column({
    type: 'text',
    name: 'description',
    nullable: true,
    comment: 'Chat Group Description | 聊天描述',
  })
  description: string | null;

  @Column({
    type: 'jsonb',
    name: 'config',
    nullable: true,
    comment: 'Chat Group Configuration | 聊天配置',
  })
  config: ChatGroupConfig | null;

  @Column({
    type: 'varchar',
    length: 20,
    name: 'source',
    default: CHAT_SOURCE.CUSTOM,
    comment: '来源 | Source',
  })
  public source: CHAT_SOURCE;

  @Column({ type: 'text', name: 'client_id', nullable: true, comment: 'Client ID | 客户端ID' })
  clientId: string | null;

  @Column({ type: 'text', name: 'user_id', comment: 'User ID | 用户ID' })
  userId: string;

  @Column({
    type: 'boolean',
    name: 'pinned',
    default: false,
    comment: 'Is Pinned | 是否置顶',
  })
  pinned: boolean;
}

// @Entity('ai_chat_agent', { comment: 'Chat Group Agents | 聊天代理关联表' })
// @Index('ai_chat_agent_chat_id_agent_id_unique', ['chatGroupId', 'agentId'], {
//   unique: true,
// })
// @Index('ai_chat_agent_user_id_idx', ['userId'])
// export class ChatGroupAgentEntity {
//   @PrimaryColumn({ type: 'text', name: 'chat_id', comment: 'Chat Group ID | 聊天ID' })
//   chatGroupId: string;

//   @PrimaryColumn({ type: 'text', name: 'agent_id', comment: 'Agent ID | 代理ID' })
//   agentId: string;

//   @Column({ type: 'text', name: 'user_id', comment: 'User ID | 用户ID' })
//   userId: string;

//   @Column({
//     type: 'boolean',
//     name: 'enabled',
//     default: true,
//     comment: 'Is Enabled | 是否启用',
//   })
//   enabled: boolean;

//   @Column({
//     type: 'integer',
//     name: 'order',
//     default: 0,
//     comment: 'Display Order | 显示顺序',
//   })
//   order: number;

//   @Column({
//     type: 'text',
//     name: 'role',
//     default: 'participant',
//     comment: 'Role in Group | 组内角色',
//   })
//   role: string;
// }
