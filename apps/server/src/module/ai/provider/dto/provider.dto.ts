import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { PROVIDER_SOURCE } from '../entities/provider.entity';

export class CreateProviderDto {
  @ApiProperty({ description: '服务商名称', example: 'OpenAI Official' })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Provider 唯一标识（可选，不传则由 name 生成）',
    required: false,
    example: 'openai',
  })
  @IsOptional()
  @IsString()
  provider?: string;

  @ApiProperty({ description: '用户 ID（admin 场景下可指定）', required: false, example: '1' })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiProperty({ description: '服务商描述', required: false, example: 'OpenAI 官方 API' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'logo 链接', required: false })
  @IsOptional()
  @IsString()
  logo?: string;

  @ApiProperty({ description: '排序字段', required: false, example: 0 })
  @IsOptional()
  @IsNumber()
  sort?: number;

  @ApiProperty({ description: '是否启用', required: false, example: true })
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @ApiProperty({ description: '是否允许前端获取密钥', required: false, example: false })
  @IsOptional()
  @IsBoolean()
  fetchOnClient?: boolean;

  @ApiProperty({ description: '检查模型用字段', required: false, example: 'deepseek-chat' })
  @IsOptional()
  @IsString()
  checkModel?: string;

  @ApiProperty({
    description: '适配器类型',
    required: false,
    example: 'deepseek',
    enum: ['deepseek', 'openai-compatible'],
  })
  @IsOptional()
  @IsString()
  adapter?: string;

  @ApiProperty({
    description: '模型接口基础地址',
    required: false,
    example: 'https://api.deepseek.com',
  })
  @IsOptional()
  @IsString()
  baseUrl?: string;

  @ApiProperty({
    description: '模型列表接口地址（可选）',
    required: false,
    example: 'https://api.deepseek.com/models',
  })
  @IsOptional()
  @IsString()
  modelListUrl?: string;

  @ApiProperty({
    description: 'API Key（仅写入，不会在接口中明文返回）',
    required: false,
  })
  @IsOptional()
  @IsString()
  apiKey?: string;

  @ApiProperty({ description: '是否清除已保存的 API Key', required: false })
  @IsOptional()
  @IsBoolean()
  clearApiKey?: boolean;

  @ApiProperty({ description: 'Provider 核心相关设置', required: false, example: {} })
  @IsOptional()
  @IsObject()
  settings?: Record<string, any>;

  @ApiProperty({ description: 'Provider 偏好属性配置', required: false, example: {} })
  @IsOptional()
  @IsObject()
  config?: Record<string, any>;

  @ApiProperty({
    description: '来源',
    required: false,
    enum: PROVIDER_SOURCE,
    example: PROVIDER_SOURCE.CUSTOM,
  })
  @IsOptional()
  @IsEnum(PROVIDER_SOURCE)
  source?: PROVIDER_SOURCE;
}

export class UpdateProviderDto {
  @ApiProperty({ description: '服务商名称', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: '服务商描述', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: '用户 ID（admin 场景下可指定）', required: false })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiProperty({ description: 'logo 链接', required: false })
  @IsOptional()
  @IsString()
  logo?: string;

  @ApiProperty({ description: '排序字段', required: false })
  @IsOptional()
  @IsNumber()
  sort?: number;

  @ApiProperty({ description: '是否启用', required: false })
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @ApiProperty({ description: '是否允许前端获取密钥', required: false })
  @IsOptional()
  @IsBoolean()
  fetchOnClient?: boolean;

  @ApiProperty({ description: '检查模型用字段', required: false })
  @IsOptional()
  @IsString()
  checkModel?: string;

  @ApiProperty({
    description: '适配器类型',
    required: false,
    enum: ['deepseek', 'openai-compatible'],
  })
  @IsOptional()
  @IsString()
  adapter?: string;

  @ApiProperty({ description: '模型接口基础地址', required: false })
  @IsOptional()
  @IsString()
  baseUrl?: string;

  @ApiProperty({ description: '模型列表接口地址（可选）', required: false })
  @IsOptional()
  @IsString()
  modelListUrl?: string;

  @ApiProperty({ description: 'API Key（仅写入，留空表示保持原值）', required: false })
  @IsOptional()
  @IsString()
  apiKey?: string;

  @ApiProperty({ description: '是否清除已保存的 API Key', required: false })
  @IsOptional()
  @IsBoolean()
  clearApiKey?: boolean;

  @ApiProperty({ description: 'Provider 核心相关设置', required: false })
  @IsOptional()
  @IsObject()
  settings?: Record<string, any>;

  @ApiProperty({ description: 'Provider 偏好属性配置', required: false })
  @IsOptional()
  @IsObject()
  config?: Record<string, any>;

  @ApiProperty({ description: '来源', required: false, enum: PROVIDER_SOURCE })
  @IsOptional()
  @IsEnum(PROVIDER_SOURCE)
  source?: PROVIDER_SOURCE;
}

export class ToggleProviderDto {
  @ApiProperty({ description: '是否启用' })
  @IsBoolean()
  isEnabled: boolean;

  @ApiProperty({ description: '用户 ID（admin 场景下可指定）', required: false })
  @IsOptional()
  @IsString()
  userId?: string;
}

export class ProviderModelDto {
  @ApiProperty({ description: '模型 ID（兼容字段）', required: false })
  @IsOptional()
  @IsString()
  id?: string;

  @ApiProperty({ description: '模型 ID', required: false })
  @IsOptional()
  @IsString()
  modelId?: string;

  @ApiProperty({ description: '显示名', required: false })
  @IsOptional()
  @IsString()
  displayName?: string;

  @ApiProperty({ description: '模型描述', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: '组织', required: false })
  @IsOptional()
  @IsString()
  organization?: string;

  @ApiProperty({ description: '是否启用', required: false })
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @ApiProperty({ description: '排序', required: false })
  @IsOptional()
  @IsNumber()
  sort?: number;

  @ApiProperty({
    description: '价格（如 { inputPer1M: 0.27, outputPer1M: 1.1, currency: "USD" }）',
    required: false,
  })
  @IsOptional()
  @IsObject()
  pricing?: Record<string, any>;

  @ApiProperty({ description: '模型参数', required: false })
  @IsOptional()
  @IsObject()
  parameters?: Record<string, any>;

  @ApiProperty({ description: '模型配置', required: false })
  @IsOptional()
  @IsObject()
  config?: Record<string, any>;

  @ApiProperty({ description: '模型能力', required: false })
  @IsOptional()
  @IsObject()
  abilities?: Record<string, any>;

  @ApiProperty({ description: '上下文窗口 Token 数', required: false })
  @IsOptional()
  @IsNumber()
  contextWindowTokens?: number;

  @ApiProperty({ description: '来源', required: false })
  @IsOptional()
  @IsString()
  source?: string;

  @ApiProperty({ description: '发布时间', required: false })
  @IsOptional()
  @IsString()
  releasedAt?: string;
}

export class SyncProviderModelsDto {
  @ApiProperty({ description: '服务商 providerId', required: false })
  @IsOptional()
  @IsString()
  providerId?: string;

  @ApiProperty({ description: '用户 ID（admin 场景下可指定）', required: false })
  @IsOptional()
  @IsString()
  userId?: string;
}

export class SetModelPreferenceDto {
  @ApiProperty({ description: 'Provider 标识', example: 'deepseek' })
  @IsString()
  provider: string;

  @ApiProperty({ description: '模型 ID', example: 'deepseek-chat' })
  @IsString()
  model: string;

  @ApiProperty({ description: '可选温度', required: false, minimum: 0, maximum: 2 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(2)
  temperature?: number;
}
