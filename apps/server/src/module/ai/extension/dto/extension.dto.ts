import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsEnum,
  IsArray,
  IsBoolean,
  IsObject,
  IsNumber,
  Min,
  Max,
} from 'class-validator';
import { ExtensionType } from '../entities/extension.entity';

export class CreateExtensionDto {
  @ApiProperty({ description: 'Extension title' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ description: 'Extension description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: ExtensionType, description: 'Extension type: plugin/mcp/agent' })
  @IsEnum(ExtensionType)
  type: ExtensionType;

  @ApiPropertyOptional({ type: [String], description: 'Extension tags' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ description: 'Extension avatar URL' })
  @IsOptional()
  @IsString()
  avatar?: string;

  @ApiPropertyOptional({ description: 'Background color for UI' })
  @IsOptional()
  @IsString()
  backgroundColor?: string;

  @ApiPropertyOptional({ type: [String], description: 'Plugin list for plugin type' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  plugins?: string[];

  @ApiPropertyOptional({ description: 'Client ID for external integration' })
  @IsOptional()
  @IsString()
  clientId?: string;

  @ApiPropertyOptional({ description: 'Chat configuration for agent type' })
  @IsOptional()
  @IsObject()
  chatConfig?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Few shot examples for agent type' })
  @IsOptional()
  @IsObject()
  fewShots?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Model name for agent type' })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiPropertyOptional({ description: 'Model parameters for agent type' })
  @IsOptional()
  @IsObject()
  params?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Provider name for agent type' })
  @IsOptional()
  @IsString()
  provider?: string;

  @ApiPropertyOptional({ description: 'System role/prompt for agent type' })
  @IsOptional()
  @IsString()
  systemRole?: string;

  @ApiPropertyOptional({ description: 'TTS configuration for agent type' })
  @IsOptional()
  @IsObject()
  tts?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Virtual extension flag' })
  @IsOptional()
  @IsBoolean()
  virtual?: boolean;

  @ApiPropertyOptional({ description: 'Opening message for agent type' })
  @IsOptional()
  @IsString()
  openingMessage?: string;

  @ApiPropertyOptional({ type: [String], description: 'Opening questions for agent type' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  openingQuestions?: string[];
}

export class ExtensionQueryDto {
  @ApiPropertyOptional({ description: 'Page number', default: 1 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ description: 'Page size', default: 10 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(200)
  pageSize?: number;

  @ApiPropertyOptional({ enum: ExtensionType, description: 'Filter by extension type' })
  @IsOptional()
  @IsEnum(ExtensionType)
  type?: ExtensionType;

  @ApiPropertyOptional({ description: 'Search by title' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ description: 'Filter by tags' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}

export class UpdateExtensionDto {
  @ApiPropertyOptional({ description: 'Extension title' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ description: 'Extension description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: ExtensionType, description: 'Extension type: plugin/mcp/agent' })
  @IsOptional()
  @IsEnum(ExtensionType)
  type?: ExtensionType;

  @ApiPropertyOptional({ type: [String], description: 'Extension tags' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ description: 'Extension avatar URL' })
  @IsOptional()
  @IsString()
  avatar?: string;

  @ApiPropertyOptional({ description: 'Background color for UI' })
  @IsOptional()
  @IsString()
  backgroundColor?: string;

  @ApiPropertyOptional({ type: [String], description: 'Plugin list for plugin type' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  plugins?: string[];

  @ApiPropertyOptional({ description: 'Client ID for external integration' })
  @IsOptional()
  @IsString()
  clientId?: string;

  @ApiPropertyOptional({ description: 'Chat configuration for agent type' })
  @IsOptional()
  @IsObject()
  chatConfig?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Few shot examples for agent type' })
  @IsOptional()
  @IsObject()
  fewShots?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Model name for agent type' })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiPropertyOptional({ description: 'Model parameters for agent type' })
  @IsOptional()
  @IsObject()
  params?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Provider name for agent type' })
  @IsOptional()
  @IsString()
  provider?: string;

  @ApiPropertyOptional({ description: 'System role/prompt for agent type' })
  @IsOptional()
  @IsString()
  systemRole?: string;

  @ApiPropertyOptional({ description: 'TTS configuration for agent type' })
  @IsOptional()
  @IsObject()
  tts?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Virtual extension flag' })
  @IsOptional()
  @IsBoolean()
  virtual?: boolean;

  @ApiPropertyOptional({ description: 'Opening message for agent type' })
  @IsOptional()
  @IsString()
  openingMessage?: string;

  @ApiPropertyOptional({ type: [String], description: 'Opening questions for agent type' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  openingQuestions?: string[];
}
