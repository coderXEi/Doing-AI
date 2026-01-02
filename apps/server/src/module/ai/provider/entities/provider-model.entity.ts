import { Entity, Column, PrimaryColumn, PrimaryGeneratedColumn } from 'typeorm';
import { BaseEntity } from 'src/common/entities/base';

/** AI 服务商下的模型表。 缓存 */
@Entity('ai_provider-model', { comment: 'AI 模型表' })
export class ProviderModelEntity extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @PrimaryColumn({
    type: 'varchar',
    length: 64,
    name: 'model_id',
    comment: 'modelId 唯一标识',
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

  @PrimaryColumn({ type: 'int', name: 'user_id', comment: '用户 ID' })
  public userId: number;

  @Column({ type: 'varchar', length: 200, name: 'display_name', nullable: true })
  public displayName: string | null;

  @Column({ type: 'text', name: 'description', nullable: true })
  public description: string | null;

  @Column({ type: 'varchar', length: 100, name: 'organization', nullable: true })
  public organization: string | null;

  @Column({ type: 'boolean', name: 'enabled', default: true })
  public enabled: boolean;

  @Column({ type: 'integer', name: 'sort', default: 0 })
  public sort: number;

  @Column({ type: 'jsonb', name: 'pricing', nullable: true })
  public pricing: Record<string, any> | null;

  @Column({ type: 'jsonb', name: 'parameters', nullable: true })
  public parameters: Record<string, any> | null;

  @Column({ type: 'jsonb', name: 'config', nullable: true })
  public config: Record<string, any> | null;

  @Column({ type: 'jsonb', name: 'abilities', nullable: true })
  public abilities: Record<string, any> | null;

  @Column({ type: 'integer', name: 'context_window_tokens', nullable: true })
  public contextWindowTokens: number | null;

  @Column({ type: 'varchar', length: 20, name: 'source', nullable: true })
  public source: string | null;

  @Column({ type: 'varchar', length: 10, name: 'released_at', nullable: true })
  public releasedAt: string | null;

  @Column({ type: 'timestamptz', name: 'accessed_at', nullable: true })
  public accessedAt: Date | null;
}
