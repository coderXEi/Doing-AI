import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsArray,
  IsBoolean,
  IsInt,
  IsNumber,
  Max,
  Min,
  IsUrl,
  IsEnum,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { MarketplaceExtensionType } from '../entities/marketplace.entity';

/**
 * 扩展状态枚举
 */
export enum ExtensionStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DRAFT = 'draft',
  ARCHIVED = 'archived',
}

/**
 * 创建扩展DTO
 */
export class CreatePluginDto {
  @ApiProperty({
    description: '扩展名称',
    example: 'ChatGPT Assistant',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: '显示名称',
    example: 'ChatGPT Assistant',
    required: false,
  })
  @IsOptional()
  @IsString()
  displayName?: string;

  @ApiProperty({
    description: '扩展描述',
    example: 'A powerful ChatGPT assistant Extension',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: '扩展分类',
    example: 'AI Assistant',
    required: false,
  })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({
    description: '扩展类型',
    enum: MarketplaceExtensionType,
    example: MarketplaceExtensionType.Plugin,
    required: false,
  })
  @IsOptional()
  @IsEnum(MarketplaceExtensionType)
  type?: MarketplaceExtensionType;

  @ApiProperty({
    description: '扩展版本',
    example: '1.0.0',
    default: '1.0.0',
  })
  @IsOptional()
  @IsString()
  version?: string = '1.0.0';

  @ApiProperty({
    description: '作者',
    example: 'John Doe',
    required: false,
  })
  @IsOptional()
  @IsString()
  author?: string;

  @ApiProperty({
    description: '作者链接',
    example: 'https://johndoe.com',
    required: false,
  })
  @IsOptional()
  @IsUrl()
  authorUrl?: string;

  @ApiProperty({
    description: '主页链接',
    example: 'https://Extension-homepage.com',
    required: false,
  })
  @IsOptional()
  @IsUrl()
  homepageUrl?: string;

  @ApiProperty({
    description: '仓库链接',
    example: 'https://github.com/user/Extension',
    required: false,
  })
  @IsOptional()
  @IsUrl()
  repositoryUrl?: string;

  @ApiProperty({
    description: '许可证',
    example: 'MIT',
    required: false,
  })
  @IsOptional()
  @IsString()
  license?: string;

  @ApiProperty({
    description: '系统提示词',
    example: 'You are a helpful AI assistant',
    required: false,
  })
  @IsOptional()
  @IsString()
  systemPrompt?: string;

  @ApiProperty({
    description: '技能',
    example: 'This Extension helps with...',
    required: false,
  })
  @IsOptional()
  @IsString()
  skill?: string;

  @ApiProperty({
    description: '技能列表',
    example: ['问答', '翻译'],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  skills?: string[];

  @ApiProperty({
    description: '来源',
    example: 'custom',
    required: false,
  })
  @IsOptional()
  @IsString()
  source?: string;

  @ApiProperty({
    description: '扩展配置',
    example: { key: 'value' },
    required: false,
  })
  @IsOptional()
  config?: Record<string, any>;

  @ApiProperty({
    description: '扩展配置（兼容字段）',
    example: { key: 'value' },
    required: false,
  })
  @IsOptional()
  pluginConfig?: Record<string, any>;

  @ApiProperty({
    description: '扩展配置（兼容字段）',
    example: { key: 'value' },
    required: false,
  })
  @IsOptional()
  extensionConfig?: Record<string, any>;

  @ApiProperty({
    description: '示例对话',
    example: { examples: [] },
    required: false,
  })
  @IsOptional()
  fewShots?: Record<string, any>;

  @ApiProperty({
    description: '模型名称',
    example: 'gpt-4',
    required: false,
  })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiProperty({
    description: '模型参数',
    example: { temperature: 0.7 },
    required: false,
  })
  @IsOptional()
  params?: Record<string, any>;

  @ApiProperty({
    description: '提供商',
    example: 'openai',
    required: false,
  })
  @IsOptional()
  @IsString()
  provider?: string;

  @ApiProperty({
    description: '系统角色',
    example: 'You are a helpful assistant',
    required: false,
  })
  @IsOptional()
  @IsString()
  systemRole?: string;

  @ApiProperty({
    description: '开场白',
    example: 'Hello! How can I help you?',
    required: false,
  })
  @IsOptional()
  @IsString()
  openingMessage?: string;

  @ApiProperty({
    description: '开场问题',
    example: ['What can I help you with?'],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  openingQuestions?: string[];

  @ApiProperty({
    description: '标签',
    example: ['ai', 'assistant', 'chatgpt'],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({
    description: '是否精选',
    example: false,
    default: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  featured?: boolean = false;

  @ApiProperty({
    description: '是否官方',
    example: false,
    default: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  official?: boolean = false;

  @ApiProperty({
    description: '是否已验证',
    example: false,
    default: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  verified?: boolean = false;

  @ApiProperty({
    description: '发布时间',
    example: '2023-01-01T00:00:00Z',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  publishedAt?: string;
}

/**
 * 更新扩展DTO
 */
export class UpdatePluginDto {
  @ApiProperty({
    description: '扩展名称',
    example: 'ChatGPT Assistant',
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    description: '显示名称',
    example: 'ChatGPT Assistant',
    required: false,
  })
  @IsOptional()
  @IsString()
  displayName?: string;

  @ApiProperty({
    description: '扩展描述',
    example: 'A powerful ChatGPT assistant Extension',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: '扩展分类',
    example: 'AI Assistant',
    required: false,
  })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({
    description: '扩展类型',
    enum: MarketplaceExtensionType,
    example: MarketplaceExtensionType.Plugin,
    required: false,
  })
  @IsOptional()
  @IsEnum(MarketplaceExtensionType)
  type?: MarketplaceExtensionType;

  @ApiProperty({
    description: '扩展版本',
    example: '1.0.0',
    required: false,
  })
  @IsOptional()
  @IsString()
  version?: string;

  @ApiProperty({
    description: '作者',
    example: 'John Doe',
    required: false,
  })
  @IsOptional()
  @IsString()
  author?: string;

  @ApiProperty({
    description: '作者链接',
    example: 'https://johndoe.com',
    required: false,
  })
  @IsOptional()
  @IsUrl()
  authorUrl?: string;

  @ApiProperty({
    description: '主页链接',
    example: 'https://Extension-homepage.com',
    required: false,
  })
  @IsOptional()
  @IsUrl()
  homepageUrl?: string;

  @ApiProperty({
    description: '仓库链接',
    example: 'https://github.com/user/Extension',
    required: false,
  })
  @IsOptional()
  @IsUrl()
  repositoryUrl?: string;

  @ApiProperty({
    description: '许可证',
    example: 'MIT',
    required: false,
  })
  @IsOptional()
  @IsString()
  license?: string;

  @ApiProperty({
    description: '系统提示词',
    example: 'You are a helpful AI assistant',
    required: false,
  })
  @IsOptional()
  @IsString()
  systemPrompt?: string;

  @ApiProperty({
    description: '技能',
    example: 'This Extension helps with...',
    required: false,
  })
  @IsOptional()
  @IsString()
  skill?: string;

  @ApiProperty({
    description: '技能列表',
    example: ['问答', '翻译'],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  skills?: string[];

  @ApiProperty({
    description: '来源',
    example: 'custom',
    required: false,
  })
  @IsOptional()
  @IsString()
  source?: string;

  @ApiProperty({
    description: '扩展配置',
    example: { key: 'value' },
    required: false,
  })
  @IsOptional()
  config?: Record<string, any>;

  @ApiProperty({
    description: '扩展配置（兼容字段）',
    example: { key: 'value' },
    required: false,
  })
  @IsOptional()
  pluginConfig?: Record<string, any>;

  @ApiProperty({
    description: '扩展配置（兼容字段）',
    example: { key: 'value' },
    required: false,
  })
  @IsOptional()
  extensionConfig?: Record<string, any>;

  @ApiProperty({
    description: '示例对话',
    example: { examples: [] },
    required: false,
  })
  @IsOptional()
  fewShots?: Record<string, any>;

  @ApiProperty({
    description: '模型名称',
    example: 'gpt-4',
    required: false,
  })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiProperty({
    description: '模型参数',
    example: { temperature: 0.7 },
    required: false,
  })
  @IsOptional()
  params?: Record<string, any>;

  @ApiProperty({
    description: '提供商',
    example: 'openai',
    required: false,
  })
  @IsOptional()
  @IsString()
  provider?: string;

  @ApiProperty({
    description: '系统角色',
    example: 'You are a helpful assistant',
    required: false,
  })
  @IsOptional()
  @IsString()
  systemRole?: string;

  @ApiProperty({
    description: '开场白',
    example: 'Hello! How can I help you?',
    required: false,
  })
  @IsOptional()
  @IsString()
  openingMessage?: string;

  @ApiProperty({
    description: '开场问题',
    example: ['What can I help you with?'],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  openingQuestions?: string[];

  @ApiProperty({
    description: '标签',
    example: ['ai', 'assistant', 'chatgpt'],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({
    description: '下载次数',
    example: 100,
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  downloadCount?: number;

  @ApiProperty({
    description: '评分',
    example: 4.5,
    required: false,
  })
  @IsOptional()
  @IsNumber({ allowInfinity: false, allowNaN: false })
  @Min(0)
  @Max(5)
  rating?: number;

  @ApiProperty({
    description: '评分数量',
    example: 20,
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  ratingCount?: number;

  @ApiProperty({
    description: '扩展状态',
    enum: ExtensionStatus,
    example: ExtensionStatus.ACTIVE,
    required: false,
  })
  @IsOptional()
  @IsEnum(ExtensionStatus)
  status?: ExtensionStatus;

  @ApiProperty({
    description: '是否精选',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @ApiProperty({
    description: '是否官方',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  official?: boolean;

  @ApiProperty({
    description: '是否已验证',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  verified?: boolean;

  @ApiProperty({
    description: '发布时间',
    example: '2023-01-01T00:00:00Z',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  publishedAt?: string;
}

/**
 * 查询扩展DTO
 */
export class QueryPluginDto {
  @ApiProperty({
    description: '页码',
    example: 1,
    default: 1,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiProperty({
    description: '每页数量',
    example: 20,
    default: 20,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @ApiProperty({
    description: '分类',
    example: 'AI Assistant',
    required: false,
  })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({
    description: '扩展类型',
    enum: MarketplaceExtensionType,
    example: MarketplaceExtensionType.Plugin,
    required: false,
  })
  @IsOptional()
  @IsEnum(MarketplaceExtensionType)
  type?: MarketplaceExtensionType;

  @ApiProperty({
    description: '状态',
    enum: ExtensionStatus,
    example: ExtensionStatus.ACTIVE,
    required: false,
  })
  @IsOptional()
  @IsEnum(ExtensionStatus)
  status?: ExtensionStatus;

  @ApiProperty({
    description: '是否精选',
    example: false,
    required: false,
  })
  @IsOptional()
  @Type(() => Boolean)
  featured?: boolean;

  @ApiProperty({
    description: '是否官方',
    example: false,
    required: false,
  })
  @IsOptional()
  @Type(() => Boolean)
  official?: boolean;

  @ApiProperty({
    description: '搜索关键词',
    example: 'chatgpt',
    required: false,
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({
    description: '排序字段',
    example: 'createdAt',
    required: false,
  })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiProperty({
    description: '排序方向',
    example: 'DESC',
    required: false,
  })
  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC';
}
