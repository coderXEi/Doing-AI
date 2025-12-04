import { Repository } from 'typeorm';
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ResultData } from 'src/common/utils/result';
import { ProviderEntity, PROVIDER_STATUS, PROVIDER_TYPE } from './entities/provider.entity';
import { CreateProviderDto, UpdateProviderDto } from './dto/provider.dto';
import { getProviderTemplate, validateProviderConfig } from './config/provider-templates';
import axios from 'axios';
import { AiModelEntity } from './entities/provider-model.entity';
import { ApiKeyEntity } from './entities/api-key.entity';
import { KeyVaultsService } from 'src/common/utils/key-vault.service';

export interface CreateProviderDto {
  name: string;
  id: string; // provider id (e.g. openai, custom-1)
  description?: string;
  iconUrl?: string;
  baseUrl?: string;
  // key vaults should be provided as plain JSON; service will encrypt before saving
  keyVaults?: Record<string, any>;
  apiKey: string;
  proxyUrl?: string;
  config?: Record<string, any>;
  supportedModels?: string[];
  priority?: number;
  maxRequestsPerMinute?: number;
  maxTokensPerRequest?: number;
  docUrl?: string;
  signupUrl?: string;
  createdBy: string; // user id who creates this provider record
}

export interface UpdateProviderDto extends Partial<CreateProviderDto> {
  updatedBy?: string;
}

@Injectable()
export class ProviderService {
  constructor(
    @InjectRepository(ProviderEntity)
    private readonly providerRepo: Repository<ProviderEntity>,
    @InjectRepository(AiModelEntity)
    private readonly modelRepo: Repository<AiModelEntity>,
    @InjectRepository(ApiKeyEntity)
    private readonly apiKeyRepo: Repository<ApiKeyEntity>,
  ) {}

  /** 获取服务商模板 */
  getProviderTemplates() {
    return ResultData.ok({
      [PROVIDER_TYPE.OPENAI]: getProviderTemplate(PROVIDER_TYPE.OPENAI),
      [PROVIDER_TYPE.CLAUDE]: getProviderTemplate(PROVIDER_TYPE.CLAUDE),
      [PROVIDER_TYPE.GEMINI]: getProviderTemplate(PROVIDER_TYPE.GEMINI),
      [PROVIDER_TYPE.AZURE_OPENAI]: getProviderTemplate(PROVIDER_TYPE.AZURE_OPENAI),
      [PROVIDER_TYPE.CUSTOM]: getProviderTemplate(PROVIDER_TYPE.CUSTOM)
    });
  }

  /** 创建 AI 服务商 */
  async createProvider(data: CreateProviderDto) {
    // 检查名称是否已存在
    const existing = await this.providerRepo.findOne({ where: { name: data.name } });
    // ensure per-user uniqueness of (id, createdBy)
    const userId = data.createdBy;
    const existing = await this.providerRepo.findOne({ where: { id: data.id, user_id: userId } as any });
    if (existing) {
      throw new BadRequestException('该 provider id 对当前用户已存在');
    }

    // encrypt keyVaults if present
    let keyVaultsEncrypted = null;
    if (data.keyVaults) {
      keyVaultsEncrypted = KeyVaultsService.encrypt(JSON.stringify(data.keyVaults));
    }

    const providerRecord: any = {
      id: data.id,
      user_id: userId,
      name: data.name,
      description: data.description,
      sort: data.priority || 0,
      enabled: true,
      fetch_on_client: false,
      key_vaults: keyVaultsEncrypted,
      source: 'custom',
      settings: data.settings || null,
      config: data.config || null,
      accessed_at: null,
      created_at: new Date(),
      updated_at: new Date(),
    };

    await this.providerRepo.save(providerRecord);
    return ResultData.ok(providerRecord);
  }

  /** 获取所有 AI 服务商 */
  async findAll(includeDisabled = false) {
    const where = includeDisabled ? {} : { isEnabled: true };
    const providers = await this.providerRepo.find({ 
      where,
      order: { priority: 'DESC', createdAt: 'DESC' }
    });
    return ResultData.ok(providers);
  }

  /** 根据 ID 获取服务商 */
  async findById(id: number) {
    const provider = await this.providerRepo.findOne({ where: { id } });
    const provider = await this.providerRepo.findOne({ where: { id: id } as any });
    if (!provider) throw new NotFoundException('服务商不存在');
    // decrypt key vaults before returning
    const copy: any = { ...provider } as any;
    if (copy.key_vaults) {
      const decrypted = KeyVaultsService.decrypt(copy.key_vaults);
      copy.key_vaults = decrypted ? JSON.parse(decrypted) : null;
    }
    return ResultData.ok(copy);
  }

  /** 根据类型获取服务商 */
  async findByType(type: PROVIDER_TYPE) {
    const providers = await this.providerRepo.find({ 
      where: { type, isEnabled: true },
      order: { priority: 'DESC' }
    });
    return ResultData.ok(providers);
  }

  /** 更新服务商 */
  async updateProvider(id: number, data: UpdateProviderDto) {
    const provider = await this.providerRepo.findOne({ where: { id } });
    if (!provider) {
      throw new NotFoundException('服务商不存在');
    }

    // 如果更新了名称，检查是否重复
    if (data.name && data.name !== provider.name) {
      const existing = await this.providerRepo.findOne({ where: { name: data.name } });
      if (existing) {
        throw new BadRequestException('服务商名称已存在');
      }
    }

    await this.providerRepo.update(id, {
      ...data,
      updatedAt: new Date(),
    });

    // 如果更新了关键配置，重新进行健康检查
    if (data.baseUrl || data.apiKey || data.proxyUrl) {
      await this.healthCheck(id);
    }

    return this.findById(id);
  }

  /** 删除服务商 */
  async deleteProvider(id: number) {
    const provider = await this.providerRepo.findOne({ where: { id } });
    if (!provider) {
      throw new NotFoundException('服务商不存在');
    }

    await this.providerRepo.delete(id);
    return ResultData.ok({ message: '删除成功' });
  }

  /** 启用/禁用服务商 */
  async toggleProvider(id: number, isEnabled: boolean, updatedBy?: number) {
    const provider = await this.providerRepo.findOne({ where: { id } });
    if (!provider) {
      throw new NotFoundException('服务商不存在');
    }

    await this.providerRepo.update(id, { 
      isEnabled, 
      updatedBy,
      updatedAt: new Date()
    });

    return ResultData.ok({ message: isEnabled ? '已启用' : '已禁用' });
  }

  /** 健康检查 */
  async healthCheck(id: number) {
    const provider = await this.providerRepo.findOne({ where: { id } });
    if (!provider) {
      throw new NotFoundException('服务商不存在');
    }

    let status = PROVIDER_STATUS.ACTIVE;
    let error = null;

    try {
      // 根据不同类型进行健康检查
      await this.performHealthCheck(provider);
    } catch (e) {
      status = PROVIDER_STATUS.ERROR;
      error = e.message || '健康检查失败';
    }

    await this.providerRepo.update(id, {
      status,
      lastHealthCheck: new Date(),
      healthCheckError: error,
    });

    return ResultData.ok({ status, error });
  }

  /** 执行具体的健康检查 */
  private async performHealthCheck(provider: ProviderEntity) {
    const url = provider.proxyUrl || provider.baseUrl;
    
    switch (provider.type) {
      case PROVIDER_TYPE.OPENAI:
        await this.checkOpenAI(url, provider.apiKey);
        break;
      case PROVIDER_TYPE.CLAUDE:
        await this.checkClaude(url, provider.apiKey);
        break;
      case PROVIDER_TYPE.AZURE_OPENAI:
        await this.checkAzureOpenAI(url, provider.apiKey, provider.config);
        break;
      default:
        await this.checkGeneric(url, provider.apiKey);
    }
  }

  private async checkOpenAI(baseUrl: string, apiKey: string) {
    const response = await axios.get(`${baseUrl}/v1/models`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });
    
    if (response.status !== 200) {
      throw new Error('无法连接到 OpenAI API');
    }
  }

  private async checkClaude(baseUrl: string, apiKey: string) {
    const response = await axios.post(`${baseUrl}/v1/messages`, {
      model: 'claude-3-haiku-20240307',
      max_tokens: 1,
      messages: [{ role: 'user', content: 'test' }]
    }, {
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });
  }

  private async checkAzureOpenAI(baseUrl: string, apiKey: string, config: any) {
    const apiVersion = config?.apiVersion || '2023-12-01-preview';
    const response = await axios.get(`${baseUrl}/openai/deployments?api-version=${apiVersion}`, {
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });
  }

  private async checkGeneric(baseUrl: string, apiKey: string) {
    const response = await axios.get(`${baseUrl}/health`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });
  }

  /** 获取可用的服务商列表 */
  async getAvailableProviders() {
    const providers = await this.providerRepo.find({
      where: { 
        isEnabled: true, 
        status: PROVIDER_STATUS.ACTIVE 
      },
      order: { priority: 'DESC' }
    });
    return ResultData.ok(providers);
  }

  /** 批量健康检查 */
  async batchHealthCheck() {
    const providers = await this.providerRepo.find({ where: { isEnabled: true } });
    const results = [];
    
    for (const provider of providers) {
      try {
        const result = await this.healthCheck(provider.id);
        results.push({ id: provider.id, name: provider.name, ...result.data });
      } catch (error) {
        results.push({ 
          id: provider.id, 
          name: provider.name, 
          status: PROVIDER_STATUS.ERROR, 
          error: error.message 
        });
      }
    }
    
    return ResultData.ok(results);
  }
}
