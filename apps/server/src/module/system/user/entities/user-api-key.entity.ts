import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { BaseEntity } from 'src/common/entities/base';

@Entity('sys_user_api_keys', { comment: 'API keys table' })
export class ApiKeyEntity extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  public id: number;

  @Column({ type: 'varchar', length: 256, name: 'name' })
  public name: string;

  @Column({ type: 'varchar', length: 256, name: 'key', unique: true })
  public key: string;

  @Column({ type: 'boolean', name: 'enabled', default: true })
  public enabled: boolean;

  @Column({ type: 'timestamptz', name: 'expires_at', nullable: true })
  public expiresAt: Date | null;

  @Column({ type: 'timestamptz', name: 'last_used_at', nullable: true })
  public lastUsedAt: Date | null;

  @Column({ type: 'text', name: 'user_id' })
  public userId: string;

  @Column({ type: 'timestamptz', name: 'accessed_at', nullable: true })
  public accessedAt: Date | null;
}
