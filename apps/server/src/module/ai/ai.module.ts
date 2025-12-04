import { Module } from '@nestjs/common';
import { ProviderModule } from './provider/provider.module';
import { KnowledgeModule } from './knowledge/knowledge.module';

@Module({
  imports: [ProviderModule, KnowledgeModule],
  exports: [ProviderModule, KnowledgeModule],
})
export class AiModule {}
