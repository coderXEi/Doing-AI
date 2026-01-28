import { Entity, PrimaryColumn } from 'typeorm';

// User and post association table (User 1-N Post)
@Entity('sys_user_post', {
  comment: '用户与岗位关联表',
})
export class SysUserWithPostEntity {
  @PrimaryColumn({ type: 'varchar', length: 36, name: 'user_id', comment: '用户ID' })
  public userId: string;

  @PrimaryColumn({ type: 'int', name: 'post_id', comment: '岗位ID' })
  public postId: number;
}
