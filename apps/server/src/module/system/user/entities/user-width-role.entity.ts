import { Entity, PrimaryColumn } from 'typeorm';

// User and role association table (User N-1 Role)
@Entity('sys_user_role', {
  comment: '用户和角色关联表',
})
export class SysUserWithRoleEntity {
  @PrimaryColumn({ type: 'varchar', length: 36, name: 'user_id', comment: '用户ID' })
  public userId: string;

  @PrimaryColumn({ type: 'int', name: 'role_id', comment: '角色ID' })
  public roleId: number;
}
