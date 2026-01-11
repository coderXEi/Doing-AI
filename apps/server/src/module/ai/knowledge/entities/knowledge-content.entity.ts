import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';
import { BaseEntity } from 'src/common/entities/base';

@Entity('ai_knowledge_content', { comment: 'AI知识库内容表 | AI Knowledge Base Content Table' })
export class DocumentEntity extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id', comment: '主键ID | Primary Key ID' })
  public id: number;

  @Column({ type: 'text', name: 'file_id', nullable: true, comment: '文件ID | File ID' })
  public fileId: string | null;

  @Column({ type: 'text', name: 'title', nullable: true, comment: '文档标题 | Document Title' })
  public title: string | null;

  @Column({ type: 'text', name: 'content', nullable: true, comment: '文档内容 | Document Content' })
  public content: string | null;

  @Column({
    type: 'jsonb',
    name: 'metadata',
    nullable: true,
    comment: '元数据 | Metadata',
  })
  public metadata: Record<string, any> | null;

  @Column({ type: 'varchar', name: 'document_id', comment: '文档ID | Document ID' })
  public documentId: string;
}
