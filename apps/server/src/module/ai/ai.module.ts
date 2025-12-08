import { Module } from '@nestjs/common';
import { ProviderModule } from './provider/provider.module';
import { KnowledgeModule } from './knowledge/knowledge.module';
import { SessionModule } from './session/session.module';
import { WorkFlowModule } from './workflow/workflow.module';
import { ExtensionModule } from './extension/extension.module';
import { RunnerModule } from './runner/runner.module';

@Module({
  imports: [
    ProviderModule,
    KnowledgeModule,
    SessionModule,
    WorkFlowModule,
    ExtensionModule,
    RunnerModule,
  ],
  exports: [
    ProviderModule,
    KnowledgeModule,
    SessionModule,
    WorkFlowModule,
    ExtensionModule,
    RunnerModule,
  ],
})
export class AiModule {}
