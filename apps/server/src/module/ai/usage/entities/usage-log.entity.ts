import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

export enum AiUsageStatus {
  SUCCESS = 'success',
  ERROR = 'error',
}

@Entity('ai_usage_log', { comment: 'AI调用与费用记录表 | AI Usage Logs Table' })
@Index(['userId', 'createdAt'])
@Index(['provider', 'model'])
export class AiUsageLogEntity {
  @PrimaryGeneratedColumn('uuid')
  public id: string;

  @Column({ type: 'varchar', length: 36, name: 'user_id', comment: '用户ID | User ID' })
  public userId: string;

  @Column({ type: 'varchar', length: 64, name: 'provider', default: '', comment: 'Provider' })
  public provider: string;

  @Column({ type: 'varchar', length: 128, name: 'model', default: '', comment: 'Model' })
  public model: string;

  @Column({
    type: 'varchar',
    length: 36,
    name: 'session_id',
    nullable: true,
    comment: '会话ID | Session ID',
  })
  public sessionId: string | null;

  @Column({
    type: 'varchar',
    length: 36,
    name: 'chat_id',
    nullable: true,
    comment: '聊天ID | Chat ID',
  })
  public chatId: string | null;

  @Column({
    type: 'integer',
    name: 'prompt_tokens',
    default: 0,
    comment: '输入Token数 | Prompt Tokens',
  })
  public promptTokens: number;

  @Column({
    type: 'integer',
    name: 'completion_tokens',
    default: 0,
    comment: '输出Token数 | Completion Tokens',
  })
  public completionTokens: number;

  @Column({
    type: 'integer',
    name: 'total_tokens',
    default: 0,
    comment: '总Token数 | Total Tokens',
  })
  public totalTokens: number;

  @Column({ type: 'double precision', name: 'cost', default: 0, comment: '费用 | Cost' })
  public cost: number;

  @Column({
    type: 'varchar',
    length: 8,
    name: 'currency',
    default: 'USD',
    comment: '币种 | Currency',
  })
  public currency: string;

  @Column({
    type: 'varchar',
    length: 20,
    name: 'status',
    default: AiUsageStatus.SUCCESS,
    comment: '状态 | Status',
  })
  public status: string;

  @Column({
    type: 'integer',
    name: 'latency_ms',
    nullable: true,
    comment: '耗时毫秒 | Latency (ms)',
  })
  public latencyMs: number | null;

  @Column({
    type: 'text',
    name: 'error_message',
    nullable: true,
    comment: '错误信息 | Error Message',
  })
  public errorMessage: string | null;

  @Column({ type: 'jsonb', name: 'metadata', nullable: true, comment: '元数据 | Metadata' })
  public metadata: Record<string, any> | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at', comment: '创建时间 | Created At' })
  public createdAt: Date;
}
