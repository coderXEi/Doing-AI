import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsOptional, IsString, Max, Min, IsNumber } from 'class-validator';

export class CreateMessageDto {
  @ApiProperty({ description: '角色 | Role', example: 'user' })
  @IsString()
  role: string;

  @ApiProperty({ required: false, description: '内容 | Content' })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiProperty({ required: false, description: '推理过程 | Reasoning' })
  @IsOptional()
  reasoning?: any;

  @ApiProperty({ required: false, description: '搜索信息 | Search Info' })
  @IsOptional()
  search?: any;

  @ApiProperty({ required: false, description: '模型 | Model' })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiProperty({ required: false, description: '提供商 | Provider' })
  @IsOptional()
  @IsString()
  provider?: string;

  @ApiProperty({ required: false, description: '收藏 | Favorite', default: false })
  @IsOptional()
  @IsBoolean()
  favorite?: boolean;

  @ApiProperty({ required: false, description: '错误信息 | Error Info' })
  @IsOptional()
  error?: any;

  @ApiProperty({ required: false, description: '工具调用 | Tools' })
  @IsOptional()
  tools?: any;

  @ApiProperty({ required: false, description: '追踪ID | Trace ID' })
  @IsOptional()
  @IsString()
  traceId?: string;

  @ApiProperty({ required: false, description: '观察ID | Observation ID' })
  @IsOptional()
  @IsString()
  observationId?: string;

  @ApiProperty({ required: false, description: '客户端ID | Client ID' })
  @IsOptional()
  @IsString()
  clientId?: string;

  @ApiProperty({ required: false, description: '会话ID | Session ID' })
  @IsOptional()
  @IsString()
  sessionId?: string;

  @ApiProperty({ required: false, description: '主题ID | Topic ID' })
  @IsOptional()
  @IsString()
  topicId?: string;

  @ApiProperty({ required: false, description: '线程ID | Thread ID' })
  @IsOptional()
  @IsString()
  threadId?: string;

  @ApiProperty({ required: false, description: '父消息ID | Parent Message ID' })
  @IsOptional()
  @IsString()
  parentId?: string;

  @ApiProperty({ required: false, description: '配额消息ID | Quota Message ID' })
  @IsOptional()
  @IsString()
  quotaId?: string;

  @ApiProperty({ required: false, description: '代理ID | Agent ID' })
  @IsOptional()
  @IsString()
  agentId?: string;

  @ApiProperty({ required: false, description: '聊天ID | Chat Group ID' })
  @IsOptional()
  @IsString()
  groupId?: string;

  @ApiProperty({ required: false, description: '目标ID | Target ID' })
  @IsOptional()
  @IsString()
  targetId?: string;

  @ApiProperty({ required: false, description: '消息组ID | Message Group ID' })
  @IsOptional()
  @IsString()
  messageGroupId?: string;

  @ApiProperty({ required: false, description: '元数据 | Metadata' })
  @IsOptional()
  metadata?: any;
}

export class ListMessagesDto {
  @ApiProperty({ required: false, default: 1, description: '页码 | Page Number' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number;

  @ApiProperty({ required: false, default: 20, description: '每页数量 | Page Size' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(200)
  pageSize?: number;

  @ApiProperty({ required: false, description: '会话ID | Session ID' })
  @IsOptional()
  @IsString()
  sessionId?: string;

  @ApiProperty({ required: false, description: '主题ID | Topic ID' })
  @IsOptional()
  @IsString()
  topicId?: string;

  @ApiProperty({ required: false, description: '线程ID | Thread ID' })
  @IsOptional()
  @IsString()
  threadId?: string;

  @ApiProperty({ required: false, description: '聊天ID | Chat Group ID' })
  @IsOptional()
  @IsString()
  groupId?: string;

  @ApiProperty({ required: false, description: '消息组ID | Message Group ID' })
  @IsOptional()
  @IsString()
  messageGroupId?: string;
}

export class ToggleMessageFavoriteDto {
  @ApiProperty({ description: '收藏状态 | Favorite Status' })
  @IsBoolean()
  favorite: boolean;
}
