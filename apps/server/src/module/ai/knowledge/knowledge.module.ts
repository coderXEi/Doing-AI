import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KnowledgeBaseEntity } from './entities/knowledge.entity';
import { KnowledgeBaseFileEntity } from './entities/knowledge-file.entity';
import { DocumentEntity } from './entities/knowledge-content.entity';
import { ChunkEntity } from './entities/content-chunk.entity';
import { EmbeddingEntity } from './entities/embedding.entity';
// import { RagEvalEntity } from './entities/rag-eval.entity';
import { KnowledgeService } from './knowledge.service';
import { KnowledgeController } from './knowledge.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      KnowledgeBaseEntity,
      KnowledgeBaseFileEntity,
      DocumentEntity,
      ChunkEntity,
      EmbeddingEntity,
      // RagEvalEntity,
    ]),
  ],
  controllers: [KnowledgeController],
  providers: [KnowledgeService],
  exports: [KnowledgeService],
})
export class KnowledgeModule {}
