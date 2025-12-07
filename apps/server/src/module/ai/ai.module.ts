import { Module } from '@nestjs/common';
import { ProviderModule } from './provider/provider.module';
import { KnowledgeModule } from './knowledge/knowledge.module';
import { SessionModule } from './session/session.module';
import { WorkFlowModule } from './workflow/workflow.module';
import { RunnerModule } from './runner/runner.module';

@Module({
  imports: [ProviderModule, KnowledgeModule, SessionModule, WorkFlowModule, RunnerModule],
  exports: [ProviderModule, KnowledgeModule, SessionModule, WorkFlowModule, RunnerModule],
})
export class AiModule {}
