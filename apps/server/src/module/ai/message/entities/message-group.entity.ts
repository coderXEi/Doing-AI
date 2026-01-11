// import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';

// @Entity('ai_message_group', { comment: 'AI消息组表 | AI Message Group Table' })
// @Index('ai_message_group_client_id_user_id_unique', ['clientId', 'userId'], { unique: true })
// @Index('ai_message_group_user_id_idx', ['userId'])
// @Index('ai_message_group_topic_id_idx', ['topicId'])
// @Index('ai_message_group_parent_group_id_idx', ['parentGroupId'])
// @Index('ai_message_group_parent_message_id_idx', ['parentMessageId'])
// export class MessageGroupEntity {
//   @PrimaryColumn({
//     type: 'varchar',
//     length: 255,
//     name: 'id',
//     comment: '消息组ID | Message Group ID',
//   })
//   id: string;

//   @Column({ type: 'text', name: 'topic_id', nullable: true, comment: '主题ID | Topic ID' })
//   topicId: string | null;

//   @Column({ type: 'text', name: 'user_id', comment: '用户ID | User ID' })
//   userId: string;

//   @Column({
//     type: 'varchar',
//     length: 255,
//     name: 'parent_group_id',
//     nullable: true,
//     comment: '父消息组ID | Parent Group ID',
//   })
//   parentGroupId: string | null;

//   @Column({
//     type: 'text',
//     name: 'parent_message_id',
//     nullable: true,
//     comment: '父消息ID | Parent Message ID',
//   })
//   parentMessageId: string | null;

//   @Column({ type: 'varchar', length: 255, name: 'title', nullable: true, comment: '标题 | Title' })
//   title: string | null;

//   @Column({ type: 'text', name: 'description', nullable: true, comment: '描述 | Description' })
//   description: string | null;

//   @Column({
//     type: 'varchar',
//     length: 255,
//     name: 'client_id',
//     nullable: true,
//     comment: '客户端ID | Client ID',
//   })
//   clientId: string | null;

//   @CreateDateColumn({ type: 'timestamptz', name: 'created_at', comment: '创建时间 | Created At' })
//   createTime: Date;

//   @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at', comment: '更新时间 | Updated At' })
//   updatedAt: Date;
// }
