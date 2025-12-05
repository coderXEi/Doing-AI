import { Entity, Column, PrimaryColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export enum PROVIDER_SOURCE {
  BUILTIN = 'builtin',
  CUSTOM = 'custom',
}
/** AI 服务商配置 */
@Entity('ai_providers', { comment: 'AI providers table (per user)' })
export class ProviderEntity {
  // Provider identifier per user (like 'openai' or custom id)
  @PrimaryColumn({ type: 'varchar', length: 64, name: 'id', comment: 'Provider 唯一标识' })
  public id: string;

  // user scope: each user can have their own provider config
  @PrimaryColumn({ type: 'text', name: 'user_id', comment: '用户 ID' })
  public userId: string;

  @Column({ type: 'text', name: 'name', comment: 'Provider 名称' })
  public name: string;

  @Column({ type: 'integer', name: 'sort', default: 0, comment: '排序字段' })
  public sort: number;

  @Column({ type: 'boolean', name: 'enabled', default: true, comment: '是否启用' })
  public enabled: boolean;

  @Column({
    type: 'boolean',
    name: 'fetch_on_client',
    default: false,
    comment: '是否允许前端获取密钥',
  })
  public fetchOnClient: boolean;

  @Column({ type: 'text', name: 'check_model', nullable: true, comment: '检查模型用字段' })
  public checkModel: string | null;

  @Column({ type: 'text', name: 'logo', nullable: true, comment: 'logo 链接' })
  public logo: string | null;

  @Column({ type: 'text', name: 'description', nullable: true, comment: '描述' })
  public description: string | null;

  // Encrypted JSON string containing keys, e.g. { "apiKey": "..." }
  @Column({ type: 'text', name: 'key_vaults', nullable: true, comment: '加密后的密钥 JSON' })
  public keyVaults: string | null;

  @Column({
    type: 'varchar',
    length: 20,
    name: 'source',
    default: PROVIDER_SOURCE.CUSTOM,
    comment: '来源 (builtin/custom)',
  })
  public source: PROVIDER_SOURCE;

  @Column({ type: 'jsonb', name: 'settings', nullable: true, comment: 'Provider 相关设置' })
  public settings: Record<string, any> | null;

  @Column({ type: 'jsonb', name: 'config', nullable: true, comment: 'Provider 运行时配置' })
  public config: Record<string, any> | null;

  @Column({ type: 'timestamptz', name: 'accessed_at', nullable: true, comment: '最近访问时间' })
  public accessedAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  public createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  public updatedAt: Date;
}
