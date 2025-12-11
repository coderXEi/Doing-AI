import { Controller, Get, Query, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody } from '@nestjs/swagger';

import { ProviderService } from './provider.service';
import { CreateProviderDto, SyncProviderModelsDto } from './dto/provider.dto';
import { PROVIDER_SOURCE } from './entities/provider.entity';
import { NotRequireAuth } from 'src/module/system/user/user.decorator';
import { ChatDeepSeek } from '@langchain/deepseek';
import { AxiosService } from 'src/module/common/axios/axios.service';
@ApiTags('文档管理')
// No authentication required for AI provider module
@NotRequireAuth()
@Controller('ai/provider')
export class ProviderController {
  constructor(
    private readonly providerService: ProviderService,
    private readonly axiosService: AxiosService,
  ) {}

  @ApiOperation({ summary: '创建模型服务商' })
  @Post()
  async createProvider() {
    const deeps = {
      providerId: 'deepseek',
      userId: 1,
      name: 'DeepSeek',
      sort: 1,
      enabled: true,
      checkModel: 'deepseek-chat',
      logo: 'https://deepseek.com/logo.png',
      description: 'DeepSeek AI 模型服务。',
      source: PROVIDER_SOURCE.CUSTOM,
      core_settings: [
        {
          key: 'proxyUrl',
          desc: '接口基础地址',
          required: false,
          default: 'https://api.deepseek.com',
        },
        {
          key: 'apiKey',
          required: true,
          desc: '模型调用所需的密钥',
        },
      ],
      prefs_config: [
        {
          key: 'temperature',
          desc: '输出随机性参数',
        },
        {
          key: 'top_p',
          desc: '核采样范围',
        },
        {
          key: 'max_tokens',
          desc: '最大输出 Token 数',
        },
        {
          key: 'modelAlias',
          desc: '模型的用户自定义别名',
        },
      ],
      accessed_at: null,
    };
    return this.providerService.createProvider(deeps);
  }
  @ApiOperation({ summary: '创建 GLM 服务商' })
  @Post('/glm')
  async createGLMProvider() {
    const glm = {
      providerId: 'glm',
      userId: 1,
      name: '智谱AI (GLM)',
      sort: 2,
      enabled: true,
      checkModel: 'glm-4',
      logo: 'https://open.bigmodel.cn/static/images/logo.png',
      description: '智谱AI GLM 模型服务。',
      source: PROVIDER_SOURCE.CUSTOM,
      core_settings: [
        {
          key: 'apiKey',
          required: true,
          desc: '模型调用所需的密钥',
        },
      ],
      prefs_config: [
        {
          key: 'temperature',
          desc: '输出随机性参数',
        },
        {
          key: 'top_p',
          desc: '核采样范围',
        },
        {
          key: 'max_tokens',
          desc: '最大输出 Token 数',
        },
      ],
      accessed_at: null,
    };
    return this.providerService.createProvider(glm);
  }

  @ApiOperation({ summary: '同步模型列表' })
  @ApiBody({ type: SyncProviderModelsDto, required: true })
  @Post('/models/sync')
  async syncModels(@Body() body: SyncProviderModelsDto) {
    const list = await this.axiosService.getDeepSeekModelList();
    const models = (list?.data ?? []).map((m: any) => ({
      providerId: 'deepseek',
      displayName: m.id,
      modelId: m.id,
      userId: 1,
      organization: 'deepseek',
      description: m.description ?? 'deepseek',
      enabled: true,
      sort: 0,
      pricing: {
        free: true,
        price_per_million_tokens: 0,
      },
      parameters: {
        temperature: m.temperature ?? 0.7,
        max_tokens: m.max_tokens ?? 4096,
      },
      abilities: m.abilities ?? { chat: true },
      contextWindowTokens: m.context_window_tokens ?? 4096,
      source: m.object ?? 'deepseek',
      releasedAt: m.released_at ?? null,
      accessedAt: null,
      config: {
        source: m.object,
        owned_by: m.owned_by,
      },
    }));
    console.log('🚀 ~ log models ~:', models);
    return await this.providerService.createModels(models);
  }
}
