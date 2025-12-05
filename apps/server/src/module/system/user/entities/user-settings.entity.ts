import { Entity, Column, PrimaryColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('user_settings', { comment: '用户设置表' })
export class UserSettingsEntity {
  @PrimaryColumn({ type: 'text', name: 'id', comment: '用户 ID（主键，关联 users.id）' })
  public id: string;

  @Column({
    type: 'text',
    name: 'key_vaults',
    nullable: true,
    comment: '加密后的密钥 JSON（如 API Key）',
  })
  public keyVaults: string | null;
}
