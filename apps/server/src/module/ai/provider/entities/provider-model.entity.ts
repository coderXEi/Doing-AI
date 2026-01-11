import { Entity, Column, PrimaryColumn, PrimaryGeneratedColumn } from 'typeorm';
import { BaseEntity } from 'src/common/entities/base';

@Entity('ai_provider-model', { comment: 'AI模型表 | AI Models Table' })
export class ProviderModelEntity extends BaseEntity {
  @PrimaryGeneratedColumn({ comment: '主键ID | Primary Key ID' })
  id: number;

  @PrimaryColumn({
    type: 'varchar',
    length: 64,
    name: 'model_id',
    comment: '模型ID | Model ID',
    unique: true,
  })
  public modelId: string;

  @PrimaryColumn({
    type: 'varchar',
    length: 64,
    name: 'provider_id',
    comment: '关联 provider 的唯一 id',
  })
  public providerId: string;

  @PrimaryColumn({ type: 'int', name: 'user_id', comment: '用户ID | User ID' })
  public userId: number;

  @Column({
    type: 'varchar',
    length: 200,
    name: 'display_name',
    nullable: true,
    comment: '显示名称 | Display Name',
  })
  public displayName: string | null;

  @Column({ type: 'text', name: 'description', nullable: true, comment: '描述 | Description' })
  public description: string | null;

  @Column({
    type: 'varchar',
    length: 100,
    name: 'organization',
    nullable: true,
    comment: '组织 | Organization',
  })
  public organization: string | null;

  @Column({ type: 'boolean', name: 'enabled', default: true, comment: '是否启用 | Enabled' })
  public enabled: boolean;

  @Column({ type: 'integer', name: 'sort', default: 0, comment: '排序 | Sort Order' })
  public sort: number;

  @Column({ type: 'jsonb', name: 'pricing', nullable: true, comment: '定价 | Pricing' })
  public pricing: Record<string, any> | null;

  @Column({ type: 'jsonb', name: 'parameters', nullable: true, comment: '参数 | Parameters' })
  public parameters: Record<string, any> | null;

  @Column({ type: 'jsonb', name: 'config', nullable: true, comment: '配置 | Configuration' })
  public config: Record<string, any> | null;

  @Column({ type: 'jsonb', name: 'abilities', nullable: true, comment: '能力 | Abilities' })
  public abilities: Record<string, any> | null;

  @Column({
    type: 'integer',
    name: 'context_window_tokens',
    nullable: true,
    comment: '上下文窗口 | Context Window Tokens',
  })
  public contextWindowTokens: number | null;

  @Column({ type: 'varchar', length: 20, name: 'source', nullable: true, comment: '来源 | Source' })
  public source: string | null;

  @Column({
    type: 'varchar',
    length: 10,
    name: 'released_at',
    nullable: true,
    comment: '发布时间 | Released At',
  })
  public releasedAt: string | null;
}
