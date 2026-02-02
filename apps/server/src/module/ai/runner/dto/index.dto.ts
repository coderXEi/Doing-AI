import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsArray } from 'class-validator';

export class RunModelDto {
  @ApiProperty({ description: '服务商 provider' })
  @IsString()
  provider: string;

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

/**
 * Chat request DTO - for SSE chat endpoint
 * Server will manage message creation automatically
 */
export class ChatRequestDto {
  @ApiProperty({ description: 'Chat ID' })
  @IsString()
  chatId: string;

  @ApiProperty({ description: 'Session ID' })
  @IsString()
  sessionId: string;

  @ApiProperty({ description: 'User input content' })
  @IsString()
  content: string;

  @ApiProperty({ description: 'Provider ID', required: false, default: 'deepseek' })
  @IsOptional()
  @IsString()
  provider?: string;

  @ApiProperty({ description: 'Model name', required: false, default: 'deepseek-chat' })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiProperty({ description: 'Temperature', required: false })
  @IsOptional()
  @IsNumber()
  temperature?: number;
}
