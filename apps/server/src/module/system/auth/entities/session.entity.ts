import { Column, Entity, PrimaryGeneratedColumn, Index } from 'typeorm';

/**
 * BetterAuth 会话表
 * 存储用户的登录会话信息
 */
@Entity('auth_session', {
  comment: 'BetterAuth: 会话表',
})
export class SessionEntity {
  @PrimaryGeneratedColumn({ type: 'int', comment: '会话ID | Session ID' })
  id!: number;

  @Column('timestamp', { comment: '过期时间 | Expiration Time' })
  expiresAt!: Date;

  @Index({ unique: true })
  @Column('varchar', { comment: '会话令牌 | Session Token' })
  token!: string;

  @Column('timestamp', { comment: '创建时间 | Created At' })
  createdAt!: Date;

  @Column('timestamp', { comment: '更新时间 | Updated At' })
  updatedAt!: Date;

  @Column('text', { nullable: true, comment: 'IP地址 | IP Address' })
  ipAddress?: string | null;

  @Column('text', { nullable: true, comment: '用户代理 | User Agent' })
  userAgent?: string | null;

  @Column({ type: 'varchar', length: 36, name: 'user_id', comment: '用户ID | User ID' })
  userId!: string;
}
