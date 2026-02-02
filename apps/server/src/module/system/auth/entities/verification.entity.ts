import { Column, Entity, PrimaryGeneratedColumn, Index } from 'typeorm';

/**
 * BetterAuth 验证码表
 * 存储邮箱验证码、密码重置令牌等临时验证数据
 */
@Entity('auth_verification', {
  comment: 'BetterAuth: 验证码表',
})
export class VerificationEntity {
  @PrimaryGeneratedColumn({ type: 'int', comment: '验证码ID | Verification ID' })
  id!: number;

  @Index()
  @Column('varchar', { comment: '验证标识符(邮箱/手机等) | Identifier' })
  identifier!: string;

  @Column('text', { comment: '验证码值/令牌 | Verification Code/Token' })
  value!: string;

  @Column('timestamp', { comment: '过期时间 | Expiration Time' })
  expiresAt!: Date;

  @Column('timestamp', { comment: '创建时间 | Created At' })
  createdAt!: Date;

  @Column('timestamp', { comment: '更新时间 | Updated At' })
  updatedAt!: Date;
}
