import { Module } from '@nestjs/common';
import { ProviderModule } from './provider/provider.module';
import { KnowledgeModule } from './knowledge/knowledge.module';
import { SessionModule } from './session/session.module';
import { MessageModule } from './message/message.module';
import { ChatModule } from './chat/chat.module';
import { WorkFlowModule } from './workflow/workflow.module';
import { ExtensionModule } from './extension/extension.module';
import { RunnerModule } from './runner/runner.module';
import { MarketplaceModule } from './marketplace/marketplace.module';
import { UsageModule } from './usage/usage.module';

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
    MarketplaceModule,
    UsageModule,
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
    MarketplaceModule,
    UsageModule,
  ],
})
export class AiModule {}
