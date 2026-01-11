import { Module } from '@nestjs/common';
import { RunnerController } from './runner.controller';
import { ProviderModule } from '../provider/provider.module';
import { MessageModule } from '../message/message.module';

@Module({
  imports: [
    ProviderModule, // 导入 ProviderModule 以使用 ProviderService
    MessageModule, // 导入 MessageModule 以使用 MessageService
  ],
  controllers: [RunnerController],
})
export class RunnerModule {}
