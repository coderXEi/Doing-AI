// import { Module } from '@nestjs/common';
// import { TypeOrmModule } from '@nestjs/typeorm';
// import {
//   // Legacy
//   KnowledgeCollectionEntity,
//   DocumentChunkEntity,
//   // New
//   FileEntity,
//   KnowledgeBaseEntity,
//   KnowledgeBaseFileEntity,
//   DocumentEntity,
//   ChunkEntity,
//   EmbeddingEntity,
//   RagEvalEntity,
// } from './entities';
// import { KnowledgeService } from './knowledge.service';
// import { KnowledgeController } from './knowledge.controller';

// @Module({
//   imports: [
//     TypeOrmModule.forFeature([
//       // Legacy
//       KnowledgeCollectionEntity,
//       DocumentChunkEntity,
//       // New
//       FileEntity,
//       KnowledgeBaseEntity,
//       KnowledgeBaseFileEntity,
//       DocumentEntity,
//       ChunkEntity,
//       EmbeddingEntity,
//       RagEvalEntity,
//     ]),
//   ],
//   controllers: [KnowledgeController],
//   providers: [KnowledgeService],
//   exports: [KnowledgeService],
// })
// export class KnowledgeModule {}
