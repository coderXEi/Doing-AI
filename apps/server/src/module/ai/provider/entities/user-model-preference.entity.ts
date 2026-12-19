import { Column, CreateDateColumn, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity('ai_user_model_preference', {
  comment: '用户模型偏好表 | User Model Preference Table',
})
export class UserModelPreferenceEntity {
  @PrimaryColumn({ type: 'varchar', length: 36, name: 'user_id', comment: '用户ID | User ID' })
  public userId: string;

  @Column({ type: 'varchar', length: 64, name: 'provider_id', comment: 'Provider ID' })
  public providerId: string;

  @Column({ type: 'varchar', length: 128, name: 'model_id', comment: 'Model ID' })
  public modelId: string;

  @Column({
    type: 'double precision',
    name: 'temperature',
    nullable: true,
    comment: '温度 | Temperature',
  })
  public temperature: number | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at', comment: '创建时间 | Created At' })
  public createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at', comment: '更新时间 | Updated At' })
  public updatedAt: Date;
}
