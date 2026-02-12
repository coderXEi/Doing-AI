import { Column, CreateDateColumn, Entity, Index, UpdateDateColumn } from 'typeorm';
import { BasePrimaryUidEntity } from 'src/common/entities/base';

export enum MarketplaceExtensionType {
  Plugin = 'plugin',
  MCP = 'mcp',
  AGENT = 'agent',
}

@Entity('ai_extension_marketplace', { comment: 'AI扩展市场表 | AI Marketplace Table' })
@Index('ai_extension_marketplace_type_idx', ['type'])
@Index('ai_extension_marketplace_category_idx', ['category'])
@Index('ai_extension_marketplace_status_idx', ['status'])
@Index('ai_extension_marketplace_featured_idx', ['featured'])
@Index('ai_extension_marketplace_rating_idx', ['rating'])
@Index('ai_extension_marketplace_usage_count_idx', ['usageCount'])
@Index('ai_extension_marketplace_created_at_idx', ['createdAt'])
export class ExtensionMarketplaceEntity extends BasePrimaryUidEntity {
  @Column({ type: 'varchar', length: 255, comment: '扩展名称 | Name' })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true, comment: '显示名称 | Display Name' })
  displayName?: string;

  @Column({ type: 'text', nullable: true, comment: '扩展描述 | Extension Description' })
  description?: string;

  @Column({ type: 'varchar', length: 100, nullable: true, comment: '分类 | Category' })
  category?: string;

  @Column({
    type: 'enum',
    enum: MarketplaceExtensionType,
    default: MarketplaceExtensionType.Plugin,
    comment: '扩展类型 | Extension Type',
  })
  type: MarketplaceExtensionType;

  @Column({ type: 'varchar', length: 50, default: '1.0.0', comment: '版本 | Version' })
  version: string;

  @Column({ type: 'varchar', length: 255, nullable: true, comment: '作者 | Author' })
  author?: string;

  @Column({ type: 'varchar', length: 500, nullable: true, comment: '作者URL | Author URL' })
  authorUrl?: string;

  @Column({ type: 'varchar', length: 500, nullable: true, comment: '主页URL | Homepage URL' })
  homepageUrl?: string;

  @Column({ type: 'varchar', length: 500, nullable: true, comment: '仓库URL | Repository URL' })
  repositoryUrl?: string;

  @Column({ type: 'varchar', length: 100, nullable: true, comment: '许可证 | License' })
  license?: string;

  @Column({ type: 'jsonb', nullable: true, comment: '标签 | Tags' })
  tags?: string[];

  @Column({ type: 'int', default: 0, comment: '使用次数 | usageCount' })
  usageCount: number;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0.0, comment: '评分 | Rating' })
  rating: number;

  @Column({ type: 'int', default: 0, comment: '评分数量 | Rating Count' })
  ratingCount: number;

  @Column({ type: 'boolean', default: false, comment: '是否精选 | Featured' })
  featured: boolean;

  @Column({ type: 'boolean', default: false, comment: '是否官方 | Official' })
  official: boolean;

  @Column({ type: 'boolean', default: false, comment: '是否验证 | Verified' })
  verified: boolean;

  @Column({
    type: 'varchar',
    length: 20,
    nullable: true,
    comment: '来源 | Source',
  })
  source?: string;

  @Column({ type: 'jsonb', nullable: true, comment: '扩展配置 | Extension Configuration' })
  config?: Record<string, any>;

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

  @Column({ type: 'text', nullable: true, comment: '系统提示词 | System Prompt' })
  systemPrompt?: string;

  @Column({ type: 'jsonb', nullable: true, comment: '技能 | Skill' })
  skills?: string[];

  @Column({ type: 'text', nullable: true, comment: '开场白 | Opening Message' })
  openingMessage?: string;

  @Column({ type: 'text', array: true, nullable: true, comment: '开场问题 | Opening Questions' })
  openingQuestions?: string[];

  @Column({ type: 'jsonb', nullable: true, comment: '已安装用户 | Installed User Ids' })
  installedUserIds?: string[];

  @CreateDateColumn({ type: 'timestamp', comment: '创建时间 | Created At' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', comment: '更新时间 | Updated At' })
  updatedAt: Date;

  @Column({ type: 'timestamp', nullable: true, comment: '发布时间 | Published At' })
  publishedAt?: Date;
}
