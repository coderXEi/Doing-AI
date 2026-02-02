import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

/**
 * BetterAuth OAuth 账户表
 * 存储用户关联的第三方 OAuth 账户信息
 */
@Entity('auth_account', {
  comment: 'BetterAuth: OAuth 账户表',
})
export class AccountEntity {
  @PrimaryGeneratedColumn({ type: 'int', comment: 'OAuth账户ID | Account ID' })
  id!: number;

  @Column('text', { comment: '账户ID | Account ID' })
  accountId!: string;

  @Column('text', { comment: '提供商ID | Provider ID' })
  providerId!: string;

  @Column({ type: 'varchar', length: 36, name: 'user_id', comment: '用户ID | User ID' })
  userId!: string;

  @Column('text', { nullable: true, comment: '访问令牌 | Access Token' })
  accessToken?: string | null;

  @Column('text', { nullable: true, comment: '刷新令牌 | Refresh Token' })
  refreshToken?: string | null;

  @Column('text', { nullable: true, comment: 'ID令牌 | ID Token' })
  idToken?: string | null;

  @Column('timestamp', { nullable: true, comment: '访问令牌过期时间 | Access Token Expiration' })
  accessTokenExpiresAt?: Date | null;

  @Column('timestamp', { nullable: true, comment: '刷新令牌过期时间 | Refresh Token Expiration' })
  refreshTokenExpiresAt?: Date | null;

  @Column('text', { nullable: true, comment: '授权范围 | Scope' })
  scope?: string | null;

  @Column('text', { nullable: true, comment: '密码 | Password' })
  password?: string | null;

  @Column('timestamp', { comment: '创建时间 | Created At' })
  createdAt!: Date;

  @Column('timestamp', { comment: '更新时间 | Updated At' })
  updatedAt!: Date;
}
