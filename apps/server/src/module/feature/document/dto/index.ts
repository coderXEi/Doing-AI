import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsInt, IsNumber, IsEnum, IsBoolean } from 'class-validator';
import { DocumentType } from '../entities/document.entity';
import { PagingDto } from 'src/common/dto/index';

/**
 * CreateDocumentDto
 *
 * 创建文档 DTO。
 * 除 `title` 外其他字段通常为可选项。
 */
export class CreateDocumentDto {
  @ApiProperty({ required: true })
  @IsString()
  // Document title (required)
  title: string;

  @ApiProperty({ required: false, enum: DocumentType })
  @IsOptional()
  @IsEnum(DocumentType)
  // Document type (optional)
  type?: DocumentType;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  // Parent document ID (optional)
  parentId?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  // Icon path or name (optional)
  icon?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  // Root space ID (optional)
  rootSpaceId?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  // Sort order (optional)
  sortOrder?: number;
}

/**
 * UpdateDocumentDto
 *
 * 更新文档 DTO。
 * 所有字段都是可选的，只需要提供 `id` 和需要更新的字段。
 */
export class UpdateDocumentDto {
  @ApiProperty({ required: true })
  @IsString()
  // Document ID to update (required)
  id: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  // Document title (optional)
  title?: string;

  @ApiProperty({ required: false, enum: DocumentType })
  @IsOptional()
  @IsEnum(DocumentType)
  // Document type (optional)
  type?: DocumentType;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  // Parent document ID (optional)
  parentId?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  // Icon path or name (optional)
  icon?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  // Root space ID (optional)
  rootSpaceId?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  // Sort order (optional)
  sortOrder?: number;

  @ApiProperty({ required: false, description: '是否置顶' })
  @IsOptional()
  @IsBoolean()
  // Pin status (optional)
  pinned?: boolean;
}

/**
 * DeleteDocumentDto
 *
 * 删除文档 DTO。
 * 通过 `id` 删除指定文档。
 */
export class DeleteDocumentDto {
  @ApiProperty({ required: true })
  @IsString()
  // Document ID to delete (required)
  id: string;
}

/**
 * PublishDocumentDto
 *
 * 发布文档 DTO。
 * 发布文档会使版本号 +1。
 */
export class PublishDocumentDto {
  @ApiProperty({ required: true, description: '要发布的文档ID' })
  @IsString()
  id: string;
}

/**
 * RestoreDocumentDto
 *
 * 恢复已删除文档 DTO。
 */
export class RestoreDocumentDto {
  @ApiProperty({ required: true, description: '要恢复的文档ID' })
  @IsString()
  id: string;
}

/**
 * CreateDocumentBlockDto
 *
 * 创建文档块 DTO。
 * `value` 可为原始字符串或 base64 编码的数据；`valueSize` 必填，表示数据大小。
 */
export class CreateDocumentBlockDto {
  @ApiProperty({ required: true })
  @IsString()
  // Document ID (required)
  id: string;

  @ApiProperty({ required: true, description: 'base64 of value or raw string' })
  @IsString()
  // Block content (required), can be base64 or raw string
  value: any;

  @ApiProperty({ required: true })
  @IsNumber()
  // Content size (required)
  valueSize: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  // Character count (optional)
  characterCount?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  // Word count (optional)
  wordCount?: number;
}

/**
 * UpdateDocumentBlockDto
 *
 * 更新文档块 DTO。
 * 继承自 `CreateDocumentBlockDto`，并新增 `blockId` 字段用于标识要更新的块。
 */
export class UpdateDocumentBlockDto extends CreateDocumentBlockDto {
  @ApiProperty({ required: true })
  @IsInt()
  // Block ID to update (required)
  blockId: number;
}

/**
 * DeleteDocumentBlockDto
 *
 * 删除文档块 DTO。
 * 通过 `blockId` 删除指定文档块。
 */
export class DeleteDocumentBlockDto {
  @ApiProperty({ required: true })
  @IsInt()
  // Block ID to delete (required)
  blockId: number;
}

export class ListDocumentDto extends PagingDto {}

/**
 * SaveDocumentContentDto
 *
 * 保存文档内容 DTO。
 * 用于前端自动保存文档 JSON 内容。
 */
export class SaveDocumentContentDto {
  @ApiProperty({ required: true, description: '文档ID' })
  @IsString()
  id: string;

  @ApiProperty({ required: false, description: '文档JSON内容（BlockNote格式）', type: 'object' })
  @IsOptional()
  jsonContent: any;
}
