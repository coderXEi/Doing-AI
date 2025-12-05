import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

@Entity('ai_content_chunks', { comment: '文档切片表' })
export class ChunkEntity {
  @PrimaryGeneratedColumn({ type: 'int', name: 'id' })
  public id: number;

  @Column({ type: 'int', name: 'document_id', nullable: true, comment: '所属文档 ID' })
  public documentId: number | null;

  @Column({ type: 'int', name: 'chunk_index', comment: '切片在文档中的顺序' })
  public chunkIndex: number;

  @Column({ type: 'text', name: 'text', comment: '切片文本内容' })
  public text: string;

  @Column({ type: 'int', name: 'token_count', default: 0, comment: '估算的 token 数' })
  public tokenCount: number;

  @Column({
    type: 'jsonb',
    name: 'metadata',
    nullable: true,
    comment: '切片级元数据 (source_pos, page 等)',
  })
  public metadata: Record<string, any> | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  public createdAt: Date;
}
