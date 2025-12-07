import { Entity, Column, PrimaryColumn, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { BaseEntity } from 'src/common/entities/base';

export enum PROVIDER_SOURCE {
  BUILTIN = 'builtin', // 内置
  CUSTOM = 'custom',
}
/** AI 服务商配置 */
@Entity('ai_provider', { comment: 'AI providers table (per user)' })
export class ProviderEntity extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @PrimaryColumn({
    type: 'varchar',
    length: 64,
    name: 'provider_id',
    comment: 'Provider 唯一标识',
    unique: true,
  })
  public providerId: string;

  // user scope: each user can have their own provider config
  @Column({ type: 'int', name: 'user_id', comment: '用户 ID' })
  public userId: number;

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

  @Column({
    type: 'varchar',
    length: 20,
    name: 'source',
    default: PROVIDER_SOURCE.CUSTOM,
    comment: '来源 (builtin/custom)',
  })
  public source: PROVIDER_SOURCE;

  @Column({
    type: 'jsonb',
    name: 'core_settings',
    nullable: true,
    comment: 'Provider 核心必要相关设置',
  })
  public settings: Record<string, any> | null;

  @Column({
    type: 'jsonb',
    name: 'prefs_config',
    nullable: true,
    comment: 'Provider 偏好属性配置',
  })
  public config: Record<string, any> | null;

  @Column({ type: 'timestamptz', name: 'accessed_at', nullable: true, comment: '最近访问时间' })
  public accessedAt: Date | null;
}
