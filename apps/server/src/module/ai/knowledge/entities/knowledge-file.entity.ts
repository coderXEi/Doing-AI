import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

export enum KnowledgeBaseFileStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  DONE = 'done',
  ERROR = 'error',
}

@Entity('ai_knowledge_file', { comment: '知识库下的文件列表' })
export class KnowledgeBaseFileEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  public id: number;

  @Column({ type: 'text', name: 'knowledge_base_id', comment: '所属知识库 ID' })
  public knowledgeBaseId: string;

  @Column({ type: 'text', name: 'file_id', comment: '关联文件 ID' })
  public fileId: string;

  @Column({
    type: 'varchar',
    length: 50,
    name: 'status',
    default: KnowledgeBaseFileStatus.PENDING,
    comment: '导入/处理状态 (pending/processing/done/error)',
  })
  public status: KnowledgeBaseFileStatus;

  @Column({ type: 'jsonb', name: 'metadata', nullable: true, comment: '元数据' })
  public metadata: Record<string, any> | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  public createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  public updatedAt: Date;
}
