import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { BaseEntity } from 'src/common/entities/base';

export enum SessionType {
  AGENT = 'agent',
  GROUP = 'group',
}

@Entity('ai_session', { comment: 'AI会话表 | AI Sessions Table' })
@Index('ai_session_slug_user_id_unique', ['slug', 'userId'], { unique: true })
@Index('ai_session_client_id_user_id_unique', ['clientId', 'userId'], { unique: true })
@Index('ai_session_user_id_idx', ['userId'])
@Index('ai_session_id_user_id_idx', ['id', 'userId'])
export class SessionEntity extends BaseEntity {
  @PrimaryColumn({ type: 'text', name: 'id', comment: '会话ID | Session ID' })
  id: string;

  @Column({ type: 'varchar', length: 100, name: 'slug', comment: '会话标识 | Session Slug' })
  slug: string;

  @Column({ type: 'text', name: 'title', nullable: true, comment: '会话标题 | Session Title' })
  title: string | null;

  @Column({
    type: 'text',
    name: 'description',
    nullable: true,
    comment: '会话描述 | Session Description',
  })
  description: string | null;

  @Column({ type: 'text', name: 'avatar', nullable: true, comment: '会话头像 | Session Avatar' })
  avatar: string | null;

  @Column({
    type: 'text',
    name: 'background_color',
    nullable: true,
    comment: '背景颜色 | Background Color',
  })
  backgroundColor: string | null;

  @Column({
    type: 'enum',
    enum: SessionType,
    enumName: 'session_type_enum',
    name: 'type',
    default: SessionType.AGENT,
    comment: '会话类型 | Session Type',
  })
  type: SessionType;

  @Column({ type: 'text', name: 'user_id', comment: '用户ID | User ID' })
  userId: string;

  @Column({
    type: 'text',
    name: 'group_id',
    nullable: true,
    comment: '会话组ID | Session Group ID',
  })
  groupId: string | null;

  @Column({ type: 'text', name: 'client_id', nullable: true, comment: '客户端ID | Client ID' })
  clientId: string | null;

  @Column({ type: 'boolean', name: 'pinned', default: false, comment: '置顶 | Pinned' })
  pinned: boolean;
  /** 不知道为啥继承不行了, 必须重新写一次 */
  @Column({ type: 'char', name: 'status', default: '0', length: 1, comment: '状态' })
  public status: string;
}
