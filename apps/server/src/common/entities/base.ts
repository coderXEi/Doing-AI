import { Column, CreateDateColumn, UpdateDateColumn, PrimaryGeneratedColumn } from 'typeorm';

import { ApiProperty } from '@nestjs/swagger';

// Base entity for soft delete flag
export abstract class DeleteStatusEntity {
  // 0 = exists, 1 = deleted
  @ApiProperty({ type: String, description: '删除标志' })
  @Column({ type: 'char', name: 'del_flag', default: '0', length: 1, comment: '删除标志' })
  public delFlag: string;
}

// Status entity
export abstract class BaseStatusEntity extends DeleteStatusEntity {
  // 0 = active, 1 = disabled
  @ApiProperty({ type: String, description: '状态' })
  @Column({ type: 'char', name: 'status', default: '0', length: 1, comment: '状态' })
  public status: string;
}

// Base entity with common audit fields
export abstract class BaseEntity extends BaseStatusEntity {
  @ApiProperty({ type: String, description: '访问者' })
  @Column({ type: 'varchar', name: 'access_by', length: 64, default: '', comment: '访问者' })
  public accessBy: Date | null;

  @ApiProperty({ type: String, description: '访问时间' })
  @CreateDateColumn({
    type: 'timestamptz',
    name: 'access_time',
    default: null,
    comment: '访问时间 | Access Time',
  })
  public accessTime: Date | null;

  @ApiProperty({ type: String, description: '创建者' })
  @Column({ type: 'varchar', name: 'create_by', length: 64, default: '', comment: '创建者' })
  public createBy: string;

  @CreateDateColumn({
    type: 'timestamptz',
    name: 'create_time',
    default: null,
    comment: '创建时间',
  })
  public createTime: Date;

  @Column({ type: 'varchar', name: 'update_by', length: 64, default: '', comment: '更新者' })
  public updateBy: string;

  @UpdateDateColumn({
    type: 'timestamptz',
    name: 'update_time',
    default: null,
    comment: '更新时间',
  })
  public updateTime: Date;

  @Column({ type: 'varchar', name: 'remark', length: 500, default: null, comment: '备注' })
  public remark: string;
}

export abstract class BasePrimaryUidEntity extends BaseEntity {
  @ApiProperty({ type: String, description: '随机唯一ID' })
  @PrimaryGeneratedColumn('uuid', {
    comment: '全局唯一主键 | UUID',
  })
  public id!: string;
}
