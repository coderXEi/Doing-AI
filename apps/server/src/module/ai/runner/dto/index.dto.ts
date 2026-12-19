import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNumber, IsOptional, IsString } from 'class-validator';

export class RunModelDto {
  @ApiProperty({ description: '服务商 provider', required: false })
  @IsOptional()
  @IsString()
  provider?: string;

  @ApiProperty({ description: '模型 ID', required: false })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiProperty({ description: '用户输入的 prompt', required: false })
  @IsOptional()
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
  messages?: any[];

  @ApiProperty({ description: '工具定义', required: false })
  @IsOptional()
  toolDefinitions?: any;
}

/**
 * Chat request DTO - for SSE chat endpoint.
 * Provider/model are optional: when omitted the server uses the user's saved
 * preference and falls back to the first available enabled model.
 */
export class ChatRequestDto {
  @ApiProperty({ description: 'Chat ID', required: false })
  @IsOptional()
  @IsString()
  chatId?: string;

  @ApiProperty({ description: 'Session ID' })
  @IsString()
  sessionId: string;

  @ApiProperty({ description: 'User input content' })
  @IsString()
  content: string;

  @ApiProperty({ description: 'Provider ID', required: false })
  @IsOptional()
  @IsString()
  provider?: string;

  @ApiProperty({ description: 'Model ID', required: false })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiProperty({ description: 'Temperature', required: false })
  @IsOptional()
  @IsNumber()
  temperature?: number;

  @ApiProperty({ description: 'Max tokens', required: false })
  @IsOptional()
  @IsNumber()
  maxTokens?: number;
}
