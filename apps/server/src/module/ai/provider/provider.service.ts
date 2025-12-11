import { Repository, DataSource } from 'typeorm';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ResultData } from 'src/common/utils/result';
import { ProviderEntity, PROVIDER_SOURCE } from './entities/provider.entity';
import { ProviderModelEntity } from './entities/provider-model.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ProviderService {
  constructor(
    @InjectRepository(ProviderEntity)
    private readonly providerRepo: Repository<ProviderEntity>,
    @InjectRepository(ProviderModelEntity)
    private readonly modelRepo: Repository<ProviderModelEntity>,
    private readonly dataSource: DataSource,
  ) {}
  /** 创建模型服务商*/
  async createProvider(provider: Partial<ProviderEntity>) {
    const savedProvider = await this.providerRepo.save(provider);
    return ResultData.ok(savedProvider);
  }
  /** 批量创建模型 */
  async createModels(models) {
    const saveModels = await this.modelRepo.save(models);
    return ResultData.ok(saveModels);
  }
  /** 根据 providerId 获取 Provider */
  async getProviderByProviderId(providerId: string): Promise<ProviderEntity | null> {
    return await this.providerRepo.findOne({
      where: { providerId },
    });
  }
}
