import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntity } from 'src/common/entities/base';

@Entity('sys_role', {
  comment: '角色信息表',
})
export class SysRoleEntity extends BaseEntity {
  @ApiProperty({ type: String, description: '角色ID' })
  @PrimaryGeneratedColumn({ type: 'int', name: 'role_id', comment: '角色ID' })
  public roleId: number;

  @Column({ type: 'varchar', name: 'role_name', length: 30, comment: '角色名称' })
  public roleName: string;

  @Column({ type: 'int', name: 'role_sort', default: 0, comment: '显示顺序' })
  public roleSort: number;

  @Column({ type: 'varchar', name: 'role_key', length: 100, comment: '角色权限字符串' })
  public roleKey: string;

  // Data scope (1: All data permissions 2: Custom data permissions 3: Current department permissions 4: Current department and below permissions)
  @Column({ type: 'char', name: 'data_scope', length: 1, default: '1', comment: '数据范围' })
  public dataScope: string;

  @Column({
    type: 'boolean',
    name: 'menu_check_strictly',
    default: false,
    comment: '菜单树选择项是否关联显示',
  })
  public menuCheckStrictly: boolean;

  @Column({
    type: 'boolean',
    name: 'dept_check_strictly',
    default: false,
    comment: '部门树选择项是否关联显示',
  })
  public deptCheckStrictly: boolean;
}
