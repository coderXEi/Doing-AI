// import { Injectable } from '@nestjs/common';
// import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
// import { Repository, DataSource } from 'typeorm';
// import { KnowledgeCollectionEntity, DocumentChunkEntity } from './entities';
// import {
//   CreateCollectionDto,
//   UpdateCollectionDto,
//   CreateChunkDto,
//   BatchCreateChunksDto,
//   VectorSearchDto,
// } from './dto';

// @Injectable()
// export class KnowledgeService {
//   constructor(
//     @InjectRepository(KnowledgeCollectionEntity)
//     private readonly collectionRepo: Repository<KnowledgeCollectionEntity>,
//     @InjectRepository(DocumentChunkEntity)
//     private readonly chunkRepo: Repository<DocumentChunkEntity>,
//     @InjectDataSource()
//     private readonly dataSource: DataSource,
//   ) {}

//   // ============== Collection Operations ==============

//   async createCollection(userId: string, dto: CreateCollectionDto): Promise<KnowledgeCollectionEntity> {
//     const collection = this.collectionRepo.create({
//       ...dto,
//       userId,
//       embeddingDimensions: dto.embeddingDimensions ?? 1536,
//     });
//     return this.collectionRepo.save(collection);
//   }

//   async findCollectionsByUser(userId: string): Promise<KnowledgeCollectionEntity[]> {
//     return this.collectionRepo.find({
//       where: { userId },
//       order: { createdAt: 'DESC' },
//     });
//   }

//   async findCollectionById(id: number, userId: string): Promise<KnowledgeCollectionEntity | null> {
//     return this.collectionRepo.findOne({
//       where: { id, userId },
//     });
//   }

//   async updateCollection(id: number, userId: string, dto: UpdateCollectionDto): Promise<KnowledgeCollectionEntity | null> {
//     const collection = await this.findCollectionById(id, userId);
//     if (!collection) return null;
//     Object.assign(collection, dto);
//     return this.collectionRepo.save(collection);
//   }

//   async deleteCollection(id: number, userId: string): Promise<boolean> {
//     const result = await this.collectionRepo.delete({ id, userId });
//     return result.affected > 0;
//   }

//   // ============== Chunk Operations ==============

//   async createChunk(dto: CreateChunkDto): Promise<DocumentChunkEntity> {
//     // 使用原生 SQL 插入向量
//     const result = await this.dataSource.query(
//       `INSERT INTO document_chunks 
//        (collection_id, document_id, chunk_index, content, embedding, metadata, source_type, source_name)
//        VALUES ($1, $2, $3, $4, $5::vector, $6, $7, $8)
//        RETURNING *`,
//       [
//         dto.collectionId,
//         dto.documentId ?? null,
//         dto.chunkIndex,
//         dto.content,
//         dto.embedding,
//         dto.metadata ? JSON.stringify(dto.metadata) : null,
//         dto.sourceType ?? null,
//         dto.sourceName ?? null,
//       ],
//     );
//     return result[0];
//   }

//   async batchCreateChunks(dto: BatchCreateChunksDto): Promise<number> {
//     const { collectionId, chunks } = dto;
//     if (!chunks.length) return 0;

//     // 批量插入
//     const values: any[] = [];
//     const placeholders: string[] = [];
//     let paramIndex = 1;

//     for (const chunk of chunks) {
//       placeholders.push(
//         `($${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}::vector, $${paramIndex++}, $${paramIndex++}, $${paramIndex++})`,
//       );
//       values.push(
//         collectionId,
//         chunk.documentId ?? null,
//         chunk.chunkIndex,
//         chunk.content,
//         chunk.embedding,
//         chunk.metadata ? JSON.stringify(chunk.metadata) : null,
//         chunk.sourceType ?? null,
//         chunk.sourceName ?? null,
//       );
//     }

//     const sql = `
//       INSERT INTO document_chunks 
//       (collection_id, document_id, chunk_index, content, embedding, metadata, source_type, source_name)
//       VALUES ${placeholders.join(', ')}
//     `;

//     const result = await this.dataSource.query(sql, values);
//     return chunks.length;
//   }

//   async findChunksByCollection(collectionId: number): Promise<DocumentChunkEntity[]> {
//     return this.chunkRepo.find({
//       where: { collectionId },
//       order: { chunkIndex: 'ASC' },
//     });
//   }

//   async deleteChunksByCollection(collectionId: number): Promise<number> {
//     const result = await this.chunkRepo.delete({ collectionId });
//     return result.affected ?? 0;
//   }

//   // ============== Vector Search ==============

//   async vectorSearch(dto: VectorSearchDto): Promise<Array<{ chunk: DocumentChunkEntity; distance: number }>> {
//     const { collectionId, embedding, topK = 10, threshold } = dto;

//     let sql = `
//       SELECT 
//         id, collection_id, document_id, chunk_index, content, 
//         metadata, source_type, source_name, created_at,
//         embedding <=> $1::vector AS distance
//       FROM document_chunks
//       WHERE collection_id = $2
//     `;
//     const params: any[] = [embedding, collectionId];

//     if (threshold !== undefined) {
//       sql += ` AND embedding <=> $1::vector < $3`;
//       params.push(threshold);
//     }

//     sql += ` ORDER BY distance LIMIT $${params.length + 1}`;
//     params.push(topK);

//     const results = await this.dataSource.query(sql, params);

//     return results.map((row: any) => ({
//       chunk: {
//         id: row.id,
//         collectionId: row.collection_id,
//         documentId: row.document_id,
//         chunkIndex: row.chunk_index,
//         content: row.content,
//         metadata: row.metadata,
//         sourceType: row.source_type,
//         sourceName: row.source_name,
//         createdAt: row.created_at,
//       } as DocumentChunkEntity,
//       distance: row.distance,
//     }));
//   }

//   // 获取集合统计信息
//   async getCollectionStats(collectionId: number): Promise<{ totalChunks: number; totalDocuments: number }> {
//     const result = await this.dataSource.query(
//       `SELECT 
//         COUNT(*) as total_chunks,
//         COUNT(DISTINCT document_id) as total_documents
//        FROM document_chunks WHERE collection_id = $1`,
//       [collectionId],
//     );
//     return {
//       totalChunks: parseInt(result[0]?.total_chunks ?? '0', 10),
//       totalDocuments: parseInt(result[0]?.total_documents ?? '0', 10),
//     };
//   }
// }
