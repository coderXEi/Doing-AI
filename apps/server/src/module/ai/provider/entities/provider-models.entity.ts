import { Entity, Column, PrimaryColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

/** AI 服务商下的模型表。 缓存 */
@Entity('ai_provider-models', { comment: 'AI 模型表' })
export class AiModelEntity {
  @PrimaryColumn({ type: 'varchar', length: 150, name: 'id', comment: '模型 ID' })
  public id: string;

  @PrimaryColumn({ type: 'varchar', length: 64, name: 'provider_id', comment: '关联 provider id' })
  public providerId: string;

  @PrimaryColumn({ type: 'text', name: 'user_id', comment: '用户 ID' })
  public userId: string;

  @Column({ type: 'varchar', length: 200, name: 'display_name', nullable: true })
  public displayName: string | null;

  @Column({ type: 'text', name: 'description', nullable: true })
  public description: string | null;

  @Column({ type: 'varchar', length: 100, name: 'organization', nullable: true })
  public organization: string | null;

  @Column({ type: 'boolean', name: 'enabled', default: true })
  public enabled: boolean;

  @Column({
    type: 'varchar',
    length: 20,
    name: 'type',
    nullable: true,
    comment: 'chat/embedding/etc',
  })
  public type: string | null;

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

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  public createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  public updatedAt: Date;
}
