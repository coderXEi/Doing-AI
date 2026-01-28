import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { BasePrimaryUidEntity } from 'src/common/entities/base';

export interface ChatConfig {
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
@Entity('ai_chat_agent', { comment: 'AI 聊天助手表 | AI Chat Groups Table' })
export class ChatAgentEntity extends BasePrimaryUidEntity {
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
  config: ChatConfig | null;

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
