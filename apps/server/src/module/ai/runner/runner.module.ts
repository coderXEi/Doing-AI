import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RunnerController } from './runner.controller';

@Module({
  controllers: [RunnerController],
})
export class RunnerModule {}
