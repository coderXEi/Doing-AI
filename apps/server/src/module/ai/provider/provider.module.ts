import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { ProviderService } from './provider.service';
import { ProviderController } from './provider.controller';
import { ProviderEntity } from './entities/provider.entity';
import { ProviderModelEntity } from './entities/provider-model.entity';
import { UserModelPreferenceEntity } from './entities/user-model-preference.entity';
import { DeepSeekAdapter } from './adapters/deepseek.adapter';
import { OpenAICompatibleAdapter } from './adapters/openai-compatible.adapter';
import { ProviderAdapterRegistry } from './adapters/provider-adapter.registry';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProviderEntity, ProviderModelEntity, UserModelPreferenceEntity]),
    HttpModule,
  ],
  controllers: [ProviderController],
  providers: [ProviderService, DeepSeekAdapter, OpenAICompatibleAdapter, ProviderAdapterRegistry],
  exports: [ProviderService, ProviderAdapterRegistry],
})
export class ProviderModule {}
