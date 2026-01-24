import { IsString, IsOptional, IsNumber, IsBoolean, IsObject } from 'class-validator';

// ============== Collection DTOs ==============

export class CreateCollectionDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  embeddingModel?: string;

  @IsOptional()
  @IsNumber()
  embeddingDimensions?: number;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}

export class UpdateCollectionDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  embeddingModel?: string;

  @IsOptional()
  @IsNumber()
  embeddingDimensions?: number;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}

// ============== Document Chunk DTOs ==============

export class CreateChunkDto {
  @IsString()
  collectionId: string;

  @IsOptional()
  @IsString()
  documentId?: string;

  @IsNumber()
  chunkIndex: number;

  @IsString()
  content: string;

  @IsString()
  embedding: string; // 向量以字符串形式传入，格式如 "[0.1, 0.2, ...]"

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @IsOptional()
  @IsString()
  sourceType?: string;

  @IsOptional()
  @IsString()
  sourceName?: string;
}

export class BatchCreateChunksDto {
  @IsString()
  collectionId: string;

  chunks: Array<{
    chunkIndex: number;
    content: string;
    embedding: string;
    metadata?: Record<string, any>;
    sourceType?: string;
    sourceName?: string;
    documentId?: string;
  }>;
}

export class VectorSearchDto {
  @IsString()
  collectionId: string;

  @IsString()
  embedding: string; // 查询向量

  @IsOptional()
  @IsNumber()
  topK?: number; // 返回最相近的 K 条，默认 10

  @IsOptional()
  @IsNumber()
  threshold?: number; // 相似度阈值
}
