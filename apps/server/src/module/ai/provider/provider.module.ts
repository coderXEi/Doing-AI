import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProviderService } from './provider.service';
import { ProviderController } from './provider.controller';
import { ProviderEntity } from './entities/provider.entity';
import { ProviderModelEntity } from './entities/provider-model.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ProviderEntity, ProviderModelEntity])],
  controllers: [ProviderController],
  providers: [ProviderService],
})
export class ProviderModule {}
