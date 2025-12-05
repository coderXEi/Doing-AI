import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';

@Entity('ai_knowledge_content', { comment: '知识库-内容' })
export class DocumentEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  public id: number;

  /** 文件系统 */
  @Column({ type: 'text', name: 'file_id', nullable: true, comment: '来源文件 ID' })
  public fileId: string | null;

  @Column({ type: 'text', name: 'title', nullable: true, comment: '文档标题' })
  public title: string | null;

  @Column({ type: 'text', name: 'content', nullable: true, comment: '文档全文或聚合后的文本' })
  public content: string | null;

  @Column({
    type: 'jsonb',
    name: 'metadata',
    nullable: true,
    comment: '结构化元数据 (page, author, lang 等)',
  })
  public metadata: Record<string, any> | null;

  /** 关联协同文档同步过来的 ID  */
  @Column({ type: 'varchar', name: 'document_id', comment: '所属文档ID' })
  public documentId: string;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  public createdAt: Date;
}
