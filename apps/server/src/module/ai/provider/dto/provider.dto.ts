import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsEnum,
  IsOptional,
  IsUrl,
  IsNumber,
  IsBoolean,
  IsArray,
  IsObject,
  Max,
  Min,
} from 'class-validator';
// import { PROVIDER_TYPE } from '../entities/provider.entity';

export class CreateProviderDto {
  @ApiProperty({ description: '服务商名称', example: 'OpenAI Official' })
  @IsString()
  name: string;

  // @ApiProperty({
  //   description: '服务商类型',
  //   enum: PROVIDER_TYPE,
  //   example: PROVIDER_TYPE.OPENAI
  // })
  // @IsEnum(PROVIDER_TYPE)
  // type: PROVIDER_TYPE;

  @ApiProperty({ description: '服务商描述', required: false, example: 'OpenAI 官方 API' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: '服务商图标URL', required: false })
  @IsOptional()
  @IsUrl()
  iconUrl?: string;

  @ApiProperty({
    description: 'API基础URL',
    example: 'https://api.openai.com',
    type: 'string',
  })
  @IsUrl()
  baseUrl: string;

  @ApiProperty({
    description: 'API密钥',
    example: 'sk-xxxxxxxxxxxxxxxxxxxxxx',
  })
  @IsString()
  apiKey: string;

  @ApiProperty({
    description: 'API代理地址（可选）',
    required: false,
    example: 'https://proxy.example.com',
  })
  @IsOptional()
  @IsUrl()
  proxyUrl?: string;

  @ApiProperty({
    description: '扩展配置信息（JSON）',
    required: false,
    example: {
      apiVersion: '2023-12-01-preview',
      deployment: 'gpt-4',
      organization: 'org-xxxxxx',
    },
  })
  @IsOptional()
  @IsObject()
  config?: Record<string, any>;

  @ApiProperty({
    description: '支持的模型列表',
    required: false,
    example: ['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  supportedModels?: string[];

  @ApiProperty({
    description: '优先级（0-100，数字越大优先级越高）',
    required: false,
    example: 50,
    minimum: 0,
    maximum: 100,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  priority?: number;

  @ApiProperty({
    description: '每分钟最大请求数',
    required: false,
    example: 60,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxRequestsPerMinute?: number;

  @ApiProperty({
    description: '每次请求最大token数',
    required: false,
    example: 4096,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxTokensPerRequest?: number;

  @ApiProperty({
    description: '文档链接',
    required: false,
    example: 'https://platform.openai.com/docs',
  })
  @IsOptional()
  @IsUrl()
  docUrl?: string;

  @ApiProperty({
    description: '注册链接',
    required: false,
    example: 'https://platform.openai.com/signup',
  })
  @IsOptional()
  @IsUrl()
  signupUrl?: string;

  @ApiProperty({ description: '创建人ID' })
  @IsNumber()
  createdBy: number;
}

export class UpdateProviderDto {
  @ApiProperty({ description: '服务商名称', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  // @ApiProperty({ description: '服务商类型', enum: PROVIDER_TYPE, required: false })
  @IsOptional()
  // @IsEnum(PROVIDER_TYPE)
  // type?: PROVIDER_TYPE;
  @ApiProperty({ description: '服务商描述', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: '服务商图标URL', required: false })
  @IsOptional()
  @IsUrl()
  iconUrl?: string;

  @ApiProperty({ description: 'API基础URL', required: false })
  @IsOptional()
  @IsUrl()
  baseUrl?: string;

  @ApiProperty({ description: 'API密钥', required: false })
  @IsOptional()
  @IsString()
  apiKey?: string;

  @ApiProperty({ description: 'API代理地址', required: false })
  @IsOptional()
  @IsUrl()
  proxyUrl?: string;

  @ApiProperty({ description: '扩展配置信息', required: false })
  @IsOptional()
  @IsObject()
  config?: Record<string, any>;

  @ApiProperty({ description: '支持的模型列表', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  supportedModels?: string[];

  @ApiProperty({ description: '优先级', required: false, minimum: 0, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  priority?: number;

  @ApiProperty({ description: '每分钟最大请求数', required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxRequestsPerMinute?: number;

  @ApiProperty({ description: '每次请求最大token数', required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxTokensPerRequest?: number;

  @ApiProperty({ description: '文档链接', required: false })
  @IsOptional()
  @IsUrl()
  docUrl?: string;

  @ApiProperty({ description: '注册链接', required: false })
  @IsOptional()
  @IsUrl()
  signupUrl?: string;

  @ApiProperty({ description: '更新人ID', required: false })
  @IsOptional()
  @IsNumber()
  updatedBy?: number;
}

export class ToggleProviderDto {
  @ApiProperty({ description: '是否启用' })
  @IsBoolean()
  isEnabled: boolean;

  @ApiProperty({ description: '更新人ID', required: false })
  @IsOptional()
  @IsNumber()
  updatedBy?: number;
}

export class ProviderModelDto {
  @ApiProperty({ description: '模型 ID', required: false })
  @IsOptional()
  @IsString()
  id?: string;

  @ApiProperty({ description: '显示名', required: false })
  @IsOptional()
  @IsString()
  displayName?: string;

  @ApiProperty({ description: '模型配置', required: false })
  @IsOptional()
  @IsObject()
  config?: Record<string, any>;
}

export class SyncProviderModelsDto {
  @ApiProperty({ description: '服务商 providerId' })
  @IsOptional()
  @IsString()
  providerId: string;

  // @ApiProperty({ description: '模型列表', type: 'array', required: true })
  // @IsArray()
  // models: ProviderModelDto[];
}
