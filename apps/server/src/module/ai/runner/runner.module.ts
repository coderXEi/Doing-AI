import { Module } from '@nestjs/common';
import { RunnerController } from './runner.controller';
import { ProviderModule } from '../provider/provider.module';
import { MessageModule } from '../message/message.module';
import { UsageModule } from '../usage/usage.module';

@Module({
  imports: [ProviderModule, MessageModule, UsageModule],
  controllers: [RunnerController],
})
export class RunnerModule {}
