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

  @ApiProperty({ description: '用户 ID（admin 场景下可指定）', required: false, example: 1 })
  @IsOptional()
  @IsString()
  userId?: string;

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

  @ApiProperty({ description: '检查模型用字段', required: false })
  @IsOptional()
  @IsString()
  checkModel?: string;

  @ApiProperty({ description: 'Provider 核心必要相关设置', required: false, example: {} })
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

  // @ApiProperty({ description: '服务商类型', enum: PROVIDER_TYPE, required: false })
  @IsOptional()
  // @IsEnum(PROVIDER_TYPE)
  // type?: PROVIDER_TYPE;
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

  @ApiProperty({ description: 'Provider 核心必要相关设置', required: false })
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

  @ApiProperty({ description: '用户 ID（admin 场景下可指定）', required: false })
  @IsOptional()
  @IsString()
  userId?: string;

  // @ApiProperty({ description: '模型列表', type: 'array', required: true })
  // @IsArray()
  // models: ProviderModelDto[];
}
