import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { BaseEntity } from 'src/common/entities/base';

export enum KnowledgeBaseFileStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  DONE = 'done',
  ERROR = 'error',
}

@Entity('ai_knowledge_file', { comment: 'AI知识库文件表 | AI Knowledge Base Files Table' })
export class KnowledgeBaseFileEntity extends BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id', comment: '主键ID | Primary Key ID' })
  public id: number;

  @Column({ type: 'text', name: 'knowledge_base_id', comment: '知识库ID | Knowledge Base ID' })
  public knowledgeBaseId: string;

  @Column({ type: 'text', name: 'file_id', comment: '文件ID | File ID' })
  public fileId: string;

  // @Column({
  //   type: 'varchar',
  //   length: 50,
  //   name: 'status',
  //   default: KnowledgeBaseFileStatus.PENDING,
  //   comment: '状态 | Status',
  // })
  // public status: KnowledgeBaseFileStatus;

  @Column({ type: 'jsonb', name: 'metadata', nullable: true, comment: '元数据 | Metadata' })
  public metadata: Record<string, any> | null;
}
