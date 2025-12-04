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
  @IsNumber()
  collectionId: number;

  @IsOptional()
  @IsNumber()
  documentId?: number;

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
  @IsNumber()
  collectionId: number;

  chunks: Array<{
    chunkIndex: number;
    content: string;
    embedding: string;
    metadata?: Record<string, any>;
    sourceType?: string;
    sourceName?: string;
    documentId?: number;
  }>;
}

export class VectorSearchDto {
  @IsNumber()
  collectionId: number;

  @IsString()
  embedding: string; // 查询向量

  @IsOptional()
  @IsNumber()
  topK?: number; // 返回最相近的 K 条，默认 10

  @IsOptional()
  @IsNumber()
  threshold?: number; // 相似度阈值
}
