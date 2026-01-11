import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { BaseEntity } from 'src/common/entities/base';

export enum KnowledgeBaseVisibility {
  PRIVATE = 'private',
  PUBLIC = 'public',
  TEAM = 'team',
}

@Entity('ai_knowledge', { comment: 'AI知识库表 | AI Knowledge Base Table' })
export class KnowledgeBaseEntity extends BaseEntity {
  @PrimaryColumn({ type: 'text', name: 'id', comment: '知识库ID | Knowledge Base ID' })
  public id: string;

  @Column({ type: 'text', name: 'user_id', comment: '用户ID | User ID' })
  public userId: string;

  @Column({ type: 'text', name: 'name', comment: '知识库名称 | Knowledge Base Name' })
  public name: string;

  @Column({
    type: 'text',
    name: 'description',
    nullable: true,
    comment: '知识库描述 | Knowledge Base Description',
  })
  public description: string | null;

  @Column({
    type: 'varchar',
    length: 32,
    name: 'visibility',
    default: KnowledgeBaseVisibility.PRIVATE,
    comment: '可见性 | Visibility',
  })
  public visibility: KnowledgeBaseVisibility;

  @Column({ type: 'jsonb', name: 'metadata', nullable: true, comment: '元数据 | Metadata' })
  public metadata: Record<string, any> | null;
}
