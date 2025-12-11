import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RunnerController } from './runner.controller';
import { ProviderModule } from '../provider/provider.module';

@Module({
  imports: [ProviderModule], // 导入 ProviderModule 以使用 ProviderService
  controllers: [RunnerController],
})
export class RunnerModule {}
