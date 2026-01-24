import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { BasePrimaryUidEntity } from 'src/common/entities/base';

@Entity('ai_message', { comment: 'AI消息表 | AI Messages Table' })
export class MessageEntity extends BasePrimaryUidEntity {
  @Column({ type: 'varchar', length: 20, name: 'role', comment: '角色 | Role' })
  role: string;

  @Column({ type: 'text', name: 'content', nullable: true, comment: '内容 | Content' })
  content: string | null;

  @Column({ type: 'jsonb', name: 'reasoning', nullable: true, comment: '推理过程 | Reasoning' })
  reasoning: Record<string, any> | null;

  @Column({ type: 'jsonb', name: 'search', nullable: true, comment: '搜索信息 | Search Info' })
  search: Record<string, any> | null;

  @Column({ type: 'jsonb', name: 'metadata', nullable: true, comment: '元数据 | Metadata' })
  metadata: Record<string, any> | null;

  @Column({ type: 'varchar', length: 36, name: 'model', nullable: true, comment: '模型 | Model' })
  model: string | null;

  @Column({
    type: 'varchar',
    length: 36,
    name: 'provider',
    nullable: true,
    comment: '提供商 | Provider',
  })
  provider: string | null;

  @Column({ type: 'boolean', name: 'favorite', default: false, comment: '收藏 | Favorite' })
  favorite: boolean;

  @Column({ type: 'jsonb', name: 'error', nullable: true, comment: '错误信息 | Error Info' })
  error: Record<string, any> | null;

  @Column({ type: 'jsonb', name: 'tools', nullable: true, comment: '工具调用 | Tools' })
  tools: Record<string, any> | null;

  @Column({
    type: 'varchar',
    length: 64,
    name: 'trace_id',
    nullable: true,
    comment: '追踪ID | Trace ID',
  })
  traceId: string | null;

  @Column({
    type: 'text',
    name: 'observation_id',
    nullable: true,
    comment: '观察ID | Observation ID',
  })
  observationId: string | null;

  @Column({
    type: 'varchar',
    length: 100,
    name: 'client_id',
    nullable: true,
    comment: '客户端ID | Client ID',
  })
  clientId: string | null;

  @Column({ type: 'varchar', length: 36, name: 'user_id', comment: '用户ID | User ID' })
  userId: string;

  @Column({
    type: 'varchar',
    length: 36,
    name: 'session_id',
    comment: '会话ID | Session ID',
  })
  sessionId: string | null;

  @Column({
    type: 'varchar',
    length: 36,
    name: 'parent_id',
    nullable: true,
    comment: '父消息ID | Parent Message ID',
  })
  parentId: string | null;

  @Column({
    type: 'varchar',
    length: 36,
    name: 'quota_id',
    nullable: true,
    comment: '配额消息ID | Quota Message ID',
  })
  quotaId: string | null;

  @Column({
    type: 'varchar',
    length: 36,
    name: 'agent_id',
    nullable: true,
    comment: '代理ID | Agent ID',
  })
  agentId: string | null;

  @Column({
    type: 'varchar',
    length: 36,
    name: 'chat_id',
    nullable: true,
    comment: '聊天ID | Chat ID',
  })
  chatId: string | null;

  @Column({
    type: 'varchar',
    length: 36,
    name: 'target_id',
    nullable: true,
    comment: '目标ID | Target ID',
  })
  targetId: string | null;

  // @Column({
  //   type: 'varchar',
  //   length: 255,
  //   name: 'message_group_id',
  //   nullable: true,
  //   comment: '消息组ID | Message Group ID',
  // })
  // messageGroupId: string | null;
}
