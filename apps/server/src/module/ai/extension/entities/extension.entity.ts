import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';

export enum ExtensionType {
  PLUGIN = 'plugin',
  MCP = 'mcp',
  AGENT = 'agent',
}

@Entity('ai_extension', { comment: 'AI扩展表 | AI Extensions Table' })
@Index('title_idx', ['title'])
@Index('type_idx', ['type'])
@Index('user_id_idx', ['userId'])
export class ExtensionEntity {
  @PrimaryColumn({ type: 'varchar', length: 255, comment: '扩展ID | Extension ID' })
  id: string;

  @Column({ type: 'varchar', length: 255, comment: '扩展标题 | Extension Title' })
  title: string;

  @Column({
    type: 'varchar',
    length: 1000,
    nullable: true,
    comment: '扩展描述 | Extension Description',
  })
  description?: string;

  @Column({ type: 'enum', enum: ExtensionType, comment: '扩展类型 | Extension Type' })
  type: ExtensionType;

  @Column({ type: 'jsonb', nullable: true, comment: '扩展标签 | Extension Tags' })
  tags?: string[];

  @Column({ type: 'text', nullable: true, comment: '扩展头像 | Extension Avatar URL' })
  avatar?: string;

  @Column({ type: 'text', nullable: true, comment: '背景颜色 | Background Color' })
  backgroundColor?: string;

  @Column({ type: 'jsonb', nullable: true, comment: '插件列表 | Plugin List' })
  plugins?: string[];

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    unique: true,
    comment: '客户端ID | Client ID',
  })
  clientId?: string;

  @Column({ type: 'text', comment: '用户ID | User ID' })
  userId: string;

  @Column({ type: 'jsonb', nullable: true, comment: '聊天配置 | Chat Configuration' })
  chatConfig?: Record<string, any>;

  @Column({ type: 'jsonb', nullable: true, comment: '示例对话 | Few Shot Examples' })
  fewShots?: Record<string, any>;

  @Column({ type: 'text', nullable: true, comment: '模型名称 | Model Name' })
  model?: string;

  @Column({ type: 'jsonb', nullable: true, comment: '模型参数 | Model Parameters' })
  params?: Record<string, any>;

  @Column({ type: 'text', nullable: true, comment: '提供商 | Provider' })
  provider?: string;

  @Column({ type: 'text', nullable: true, comment: '系统角色 | System Role' })
  systemRole?: string;

  @Column({ type: 'jsonb', nullable: true, comment: '语音合成配置 | TTS Configuration' })
  tts?: Record<string, any>;

  @Column({ type: 'boolean', default: false, comment: '虚拟扩展 | Virtual Extension' })
  virtual?: boolean;

  @Column({ type: 'text', nullable: true, comment: '开场白 | Opening Message' })
  openingMessage?: string;

  @Column({ type: 'text', array: true, nullable: true, comment: '开场问题 | Opening Questions' })
  openingQuestions?: string[];

  @Column({ type: 'int', default: 0, comment: '删除标志 | Delete Flag' })
  delFlag: number;

  @Column({ type: 'int', default: 1, comment: '状态 | Status' })
  status: number;

  @CreateDateColumn({ type: 'timestamp', comment: '创建时间 | Created At' })
  createTime: Date;

  @UpdateDateColumn({ type: 'timestamp', comment: '更新时间 | Updated At' })
  updatedAt: Date;

  @Column({ type: 'varchar', length: 255, nullable: true, comment: '创建者 | Created By' })
  createBy?: string;

  @Column({ type: 'varchar', length: 255, nullable: true, comment: '更新者 | Updated By' })
  updateBy?: string;
}
