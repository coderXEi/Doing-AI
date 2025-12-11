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

export class RunModelDto {
  @ApiProperty({ description: '服务商 providerId' })
  @IsString()
  providerId: string;

  @ApiProperty({ description: '模型 ID' })
  @IsString()
  model: string;

  @ApiProperty({ description: '用户输入的 prompt' })
  @IsString()
  prompt: string;

  @ApiProperty({ description: '可选：temperature', required: false })
  @IsOptional()
  @IsNumber()
  temperature?: number;

  @ApiProperty({ description: '可选：max_tokens', required: false })
  @IsOptional()
  @IsNumber()
  max_tokens?: number;

  @ApiProperty({ description: '消息上下文', required: false })
  @IsOptional()
  @IsArray()
  messages?: [];

  @IsOptional()
  toolDefinitions?: any;
}
