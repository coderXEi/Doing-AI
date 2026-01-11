import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { BaseEntity } from 'src/common/entities/base';

enum SPACE_TYPE {
  WORKSPACE,
  PROJECT,
  PERSONAL,
}

@Entity('feat_space', { comment: '功能空间表 | Feature Space Table' })
export class SpaceEntity extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id', comment: '空间ID | Space ID' })
  public id: number;

  @Column({ type: 'varchar', length: 255, name: 'name', comment: '空间名称 | Space Name' })
  public name: string;

  @Column({
    type: 'varchar',
    length: 1024,
    name: 'description',
    comment: '空间描述 | Space Description',
    nullable: true,
  })
  public description: string;

  @Column({
    type: 'varchar',
    length: 255,
    name: 'icon',
    comment: '空间图标 | Space Icon',
    nullable: true,
  })
  public icon: string;

  @Column({
    type: 'enum',
    enum: SPACE_TYPE,
    default: SPACE_TYPE.WORKSPACE,
    name: 'type',
    comment: '空间类型 | Space Type',
    enumName: 'space_type_enum',
  })
  public type: SPACE_TYPE;

  @Column({ type: 'boolean', default: false, name: 'is_public', comment: '是否公开 | Is Public' })
  public isPublic: boolean;

  @Column({ type: 'int', name: 'owner_id', comment: '所有者ID | Owner ID' })
  public ownerId: number;
}
