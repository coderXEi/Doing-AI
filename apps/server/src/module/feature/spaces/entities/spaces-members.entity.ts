import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

enum SPACE_ROLE {
  OWNER,
  ADMIN,
  EDITOR,
  VIEWER,
  GUEST,
}

@Entity('feat_space_member', { comment: '功能空间成员表 | Feature Space Member Table' })
export class SpaceMemberEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id', comment: '主键ID | Primary Key ID' })
  public id: number;

  @Column({ type: 'int', name: 'space_id', comment: '空间ID | Space ID' })
  public spaceId: number;

  @Column({ type: 'varchar', length: 36, name: 'user_id', comment: '用户ID | User ID' })
  public userId: string;

  @Column({
    type: 'enum',
    enum: SPACE_ROLE,
    default: SPACE_ROLE.VIEWER,
    name: 'role',
    comment: '成员角色 | Member Role',
    enumName: 'space_role_enum',
  })
  public role: SPACE_ROLE;
}
