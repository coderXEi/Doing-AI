import { Module } from '@nestjs/common';
import { ProviderModule } from './provider/provider.module';
import { KnowledgeModule } from './knowledge/knowledge.module';
import { SessionModule } from './session/session.module';
import { MessageModule } from './message/message.module';
import { ChatModule } from './chat/chat.module';
import { WorkFlowModule } from './workflow/workflow.module';
import { ExtensionModule } from './extension/extension.module';
import { RunnerModule } from './runner/runner.module';

@Module({
  imports: [
    ProviderModule,
    KnowledgeModule,
    SessionModule,
    MessageModule,
    ChatModule,
    WorkFlowModule,
    ExtensionModule,
    RunnerModule,
  ],
  exports: [
    ProviderModule,
    KnowledgeModule,
    SessionModule,
    MessageModule,
    ChatModule,
    WorkFlowModule,
    ExtensionModule,
    RunnerModule,
  ],
})
export class AiModule {}
