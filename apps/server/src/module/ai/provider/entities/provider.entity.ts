import { Entity, Column, PrimaryColumn, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { BaseEntity } from 'src/common/entities/base';

export enum PROVIDER_SOURCE {
  BUILTIN = 'builtin',
  CUSTOM = 'custom',
}

@Entity('ai_provider', { comment: 'AI服务商表 | AI Providers Table' })
export class ProviderEntity extends BaseEntity {
  @PrimaryGeneratedColumn({ comment: '主键ID | Primary Key ID' })
  id: number;

  @PrimaryColumn({
    type: 'varchar',
    length: 64,
    name: 'provider',
    comment: 'Provider 唯一标识',
    unique: true,
  })
  public provider: string;

  @Column({ type: 'int', name: 'user_id', comment: '用户ID | User ID' })
  public userId: number;

  @Column({ type: 'text', name: 'name', comment: '提供商名称 | Provider Name' })
  public name: string;

  @Column({ type: 'integer', name: 'sort', default: 0, comment: '排序 | Sort Order' })
  public sort: number;

  @Column({ type: 'boolean', name: 'enabled', default: true, comment: '是否启用 | Enabled' })
  public enabled: boolean;

  @Column({
    type: 'boolean',
    name: 'fetch_on_client',
    default: false,
    comment: '客户端获取密钥 | Fetch On Client',
  })
  public fetchOnClient: boolean;

  @Column({ type: 'text', name: 'check_model', nullable: true, comment: '检查模型 | Check Model' })
  public checkModel: string | null;

  @Column({ type: 'text', name: 'logo', nullable: true, comment: 'Logo链接 | Logo URL' })
  public logo: string | null;

  @Column({ type: 'text', name: 'description', nullable: true, comment: '描述 | Description' })
  public description: string | null;

  @Column({
    type: 'varchar',
    length: 20,
    name: 'source',
    default: PROVIDER_SOURCE.CUSTOM,
    comment: '来源 | Source',
  })
  public source: PROVIDER_SOURCE;

  @Column({
    type: 'jsonb',
    name: 'core_settings',
    nullable: true,
    comment: '核心设置 | Core Settings',
  })
  public settings: Record<string, any> | null;

  @Column({
    type: 'jsonb',
    name: 'prefs_config',
    nullable: true,
    comment: '偏好配置 | Preference Config',
  })
  public config: Record<string, any> | null;
}
