import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { KnowledgeBaseFileEntity } from './knowledge-file.entity';

export enum KnowledgeBaseVisibility {
  PRIVATE = 'private',
  PUBLIC = 'public',
  TEAM = 'team',
}

@Entity('ai_knowledge', { comment: '知识库表' })
export class KnowledgeBaseEntity {
  @PrimaryColumn({ type: 'text', name: 'id' })
  public id: string;

  @Column({ type: 'text', name: 'user_id', comment: '拥有者/创建者 ID' })
  public userId: string;

  @Column({ type: 'text', name: 'name', comment: '知识库名称' })
  public name: string;

  @Column({ type: 'text', name: 'description', nullable: true, comment: '可选说明' })
  public description: string | null;

  @Column({ type: 'varchar', length: 32, name: 'visibility', default: KnowledgeBaseVisibility.PRIVATE, comment: '可见性 (private/public/team)' })
  public visibility: KnowledgeBaseVisibility;

  @Column({ type: 'jsonb', name: 'metadata', nullable: true, comment: '额外元数据' })
  public metadata: Record<string, any> | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  public createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  public updatedAt: Date;

  @OneToMany(() => KnowledgeBaseFileEntity, (kbf) => kbf.knowledgeBase)
  public files: KnowledgeBaseFileEntity[];
}
