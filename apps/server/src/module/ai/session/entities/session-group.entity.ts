// import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';

// @Entity('ai_session_group', { comment: 'AI会话组表 | AI Session Groups Table' })
// @Index('ai_session_group_client_id_user_id_unique', ['clientId', 'userId'], { unique: true })
// @Index('ai_session_group_user_id_idx', ['userId'])
// export class SessionGroupEntity {
//   @PrimaryColumn({ type: 'text', name: 'id', comment: '会话组ID | Session Group ID' })
//   id: string;

//   @Column({ type: 'text', name: 'name', comment: '会话组名称 | Session Group Name' })
//   name: string;

//   @Column({ type: 'integer', name: 'sort', nullable: true, comment: '排序 | Sort Order' })
//   sort: number | null;

//   @Column({ type: 'text', name: 'user_id', comment: '用户ID | User ID' })
//   userId: string;

//   @Column({ type: 'text', name: 'client_id', nullable: true, comment: '客户端ID | Client ID' })
//   clientId: string | null;

//   @CreateDateColumn({ type: 'timestamptz', name: 'created_at', comment: '创建时间 | Created At' })
//   createTime: Date;

//   @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at', comment: '更新时间 | Updated At' })
//   updatedAt: Date;
// }
