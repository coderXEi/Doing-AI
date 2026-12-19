import { Repository, SelectQueryBuilder, In } from 'typeorm';
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
  InternalServerErrorException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ResultData } from 'src/common/utils/result';
import { ProviderEntity, PROVIDER_SOURCE } from './entities/provider.entity';
import { ProviderModelEntity } from './entities/provider-model.entity';
import { UserModelPreferenceEntity } from './entities/user-model-preference.entity';
import { HttpService } from '@nestjs/axios';
import ProviderModels from './models/index';
import { ProviderAdapterRegistry } from './adapters/provider-adapter.registry';
import type { ProviderAdapter } from './adapters/provider-adapter.types';
import { decryptSecret, encryptSecret, isEncryptedSecret, MASKED_API_KEY } from './utils/secret';

export interface ProviderConfigInput extends Partial<ProviderEntity> {
  adapter?: string;
  baseUrl?: string;
  modelListUrl?: string;
  apiKey?: string;
  clearApiKey?: boolean;
}

export interface ModelSelection {
  provider: string;
  model: string;
  temperature?: number | null;
}

export interface ResolvedChatModel {
  llm: any;
  provider: string;
  model: string;
  providerEntity: ProviderEntity;
  modelEntity: ProviderModelEntity;
  adapterId: string;
  selection: ModelSelection;
}

export interface ResolveChatModelParams {
  userId: string;
  provider?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

const DEFAULT_DEEPSEEK_BASE_URL = 'https://api.deepseek.com';

@Injectable()
export class ProviderService {
  private readonly logger = new Logger(ProviderService.name);
  private readonly defaultUserId = '1';

  constructor(
    @InjectRepository(ProviderEntity)
    private readonly providerRepo: Repository<ProviderEntity>,
    @InjectRepository(ProviderModelEntity)
    private readonly modelRepo: Repository<ProviderModelEntity>,
    @InjectRepository(UserModelPreferenceEntity)
    private readonly preferenceRepo: Repository<UserModelPreferenceEntity>,
    private readonly httpService: HttpService,
    private readonly adapterRegistry: ProviderAdapterRegistry,
  ) {}

  private normalizeProviderId(raw: string): string {
    return raw
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  private resolveAdapterId(provider: Pick<ProviderEntity, 'provider' | 'settings'>): string {
    const configured = provider.settings?.adapter;
    if (typeof configured === 'string' && configured.trim()) {
      return configured.trim().toLowerCase();
    }
    return provider.provider === 'deepseek' ? 'deepseek' : 'openai-compatible';
  }

  private serializeProvider(provider: ProviderEntity) {
    const settings = { ...(provider.settings || {}) };
    const hasApiKey = !!settings.apiKey;
    delete settings.apiKey;

    return {
      ...provider,
      settings,
      adapter: this.resolveAdapterId(provider),
      baseUrl: settings.baseUrl ?? null,
      modelListUrl: settings.modelListUrl ?? null,
      hasApiKey,
    };
  }

  private getDecryptedApiKey(provider: ProviderEntity): string {
    const settings = provider.settings || {};
    let apiKey = decryptSecret(settings.apiKey);
    if (!apiKey) {
      const adapterId = this.resolveAdapterId(provider);
      if (adapterId === 'deepseek' || provider.provider === 'deepseek') {
        apiKey = process.env.DEEPSEEK_API_KEY || '';
      }
    }
    return apiKey;
  }

  private applyProviderSettings(
    existingSettings: Record<string, any> | null | undefined,
    input: ProviderConfigInput,
    providerId: string,
  ): Record<string, any> {
    const next: Record<string, any> = { ...(existingSettings || {}) };

    if (input.settings && typeof input.settings === 'object') {
      const incomingSettings = { ...input.settings };
      if (incomingSettings.apiKey === MASKED_API_KEY) {
        delete incomingSettings.apiKey;
      }
      Object.assign(next, incomingSettings);
    }

    if (input.adapter !== undefined) {
      const adapterId = String(input.adapter || '')
        .trim()
        .toLowerCase();
      if (adapterId) {
        next.adapter = this.adapterRegistry.assertSupported(adapterId).id;
      }
    } else if (typeof next.adapter === 'string' && next.adapter.trim()) {
      next.adapter = this.adapterRegistry.assertSupported(next.adapter.trim().toLowerCase()).id;
    }

    if (input.baseUrl !== undefined) {
      const baseUrl = String(input.baseUrl || '').trim();
      if (baseUrl) next.baseUrl = baseUrl;
      else delete next.baseUrl;
    }

    if (input.modelListUrl !== undefined) {
      const modelListUrl = String(input.modelListUrl || '').trim();
      if (modelListUrl) next.modelListUrl = modelListUrl;
      else delete next.modelListUrl;
    }

    if (input.clearApiKey) {
      delete next.apiKey;
    } else if (
      typeof input.apiKey === 'string' &&
      input.apiKey.trim() &&
      input.apiKey.trim() !== MASKED_API_KEY
    ) {
      next.apiKey = encryptSecret(input.apiKey.trim());
    } else if (
      typeof next.apiKey === 'string' &&
      next.apiKey &&
      next.apiKey !== MASKED_API_KEY &&
      !isEncryptedSecret(next.apiKey)
    ) {
      next.apiKey = encryptSecret(next.apiKey);
    }

    if (!next.adapter) {
      next.adapter = providerId === 'deepseek' ? 'deepseek' : 'openai-compatible';
    }
    if (providerId === 'deepseek' && !next.baseUrl) {
      next.baseUrl = DEFAULT_DEEPSEEK_BASE_URL;
    }
    return next;
  }

  private async mustFindProvider(provider: string): Promise<ProviderEntity> {
    const found = await this.providerRepo.findOne({
      where: { provider, delFlag: '0' } as any,
    });
    if (!found) throw new NotFoundException('Provider not found');
    return found;
  }

  private async assertAvailableProvider(providerId: string): Promise<ProviderEntity> {
    const provider = await this.providerRepo.findOne({
      where: { provider: providerId, delFlag: '0' } as any,
    });
    if (!provider) {
      throw new BadRequestException(`Provider "${providerId}" is not available`);
    }
    if (!provider.enabled) {
      throw new BadRequestException(`Provider "${providerId}" is disabled`);
    }
    return provider;
  }

  private async assertAvailableModel(providerId: string, modelId: string) {
    const provider = await this.assertAvailableProvider(providerId);
    const model = await this.modelRepo.findOne({
      where: { providerId, modelId } as any,
    });
    if (!model || !model.enabled) {
      throw new BadRequestException(
        `Model "${modelId}" is not available for provider "${providerId}"`,
      );
    }
    return { provider, model };
  }

  async createProvider(input: ProviderConfigInput) {
    const userId = input.userId || this.defaultUserId;
    const raw = input.provider || input.name || 'provider';
    const providerId = this.normalizeProviderId(String(raw));
    if (!providerId) throw new BadRequestException('Invalid provider identifier');

    const exists = await this.providerRepo.findOne({ where: { provider: providerId } });
    if (exists && exists.delFlag === '0') {
      throw new ConflictException('Provider already exists');
    }

    const settings = this.applyProviderSettings(
      exists && exists.delFlag === '1' ? exists.settings : input.settings,
      input,
      providerId,
    );

    const payload: any = {
      ...input,
      provider: providerId,
      userId,
      settings,
      source: input.source ?? exists?.source ?? PROVIDER_SOURCE.CUSTOM,
      enabled: input.enabled ?? true,
    };
    delete payload.adapter;
    delete payload.baseUrl;
    delete payload.modelListUrl;
    delete payload.apiKey;
    delete payload.clearApiKey;

    if (exists && exists.delFlag === '1') {
      await this.providerRepo.update({ id: exists.id }, {
        ...payload,
        delFlag: '0',
        status: '0',
      } as any);
      const revived = await this.mustFindProvider(providerId);
      return ResultData.ok(this.serializeProvider(revived));
    }

    try {
      const savedProvider = await this.providerRepo.save(payload);
      return ResultData.ok(this.serializeProvider(savedProvider));
    } catch (e: any) {
      this.logger.error(`createProvider failed: ${e?.message || e}`);
      throw new InternalServerErrorException('Create provider failed');
    }
  }

  async findAll({ page = 1, pageSize = 20, name, enabled, userId }: any) {
    const qb: SelectQueryBuilder<ProviderEntity> = this.providerRepo
      .createQueryBuilder('p')
      .where('p.del_flag = :del', { del: '0' });

    if (userId) qb.andWhere('p.user_id = :userId', { userId });
    if (name) qb.andWhere('p.name ILIKE :name', { name: `%${name}%` });
    if (enabled !== undefined) {
      qb.andWhere('p.enabled = :enabled', { enabled: enabled === 'true' || enabled === true });
    }

    const safePage = Math.max(1, Number(page) || 1);
    const safePageSize = Math.min(100, Math.max(1, Number(pageSize) || 20));

    const total = await qb.getCount();
    const items = await qb
      .orderBy('p.sort', 'DESC')
      .addOrderBy('p.name', 'ASC')
      .offset((safePage - 1) * safePageSize)
      .limit(safePageSize)
      .getMany();

    return ResultData.ok({
      items: items.map((provider) => this.serializeProvider(provider)),
      total,
      page: safePage,
      pageSize: safePageSize,
    });
  }

  async findOneByProvider(provider: string, _userId?: string) {
    const found = await this.mustFindProvider(provider);
    return ResultData.ok(this.serializeProvider(found));
  }

  async findOneById(id: string, userId?: string) {
    const where: any = { id, delFlag: '0' };
    if (userId) where.userId = userId;
    const found = await this.providerRepo.findOne({ where });
    if (!found) throw new NotFoundException('Provider not found');
    return ResultData.ok(this.serializeProvider(found));
  }

  async updateProvider(provider: string, input: ProviderConfigInput) {
    const found = await this.mustFindProvider(provider);
    const settings = this.applyProviderSettings(found.settings, input, found.provider);

    const patch: Record<string, any> = {
      settings,
    };
    for (const key of [
      'name',
      'description',
      'logo',
      'sort',
      'enabled',
      'fetchOnClient',
      'checkModel',
      'config',
    ] as const) {
      if ((input as any)[key] !== undefined) {
        patch[key] = (input as any)[key];
      }
    }

    await this.providerRepo.update({ id: found.id }, patch as any);
    const updated = await this.mustFindProvider(provider);
    return ResultData.ok(this.serializeProvider(updated));
  }

  async deleteProvider(provider: string, _userId?: string) {
    const found = await this.mustFindProvider(provider);
    if (found.source === PROVIDER_SOURCE.BUILTIN) {
      throw new BadRequestException('Builtin provider cannot be deleted');
    }

    await this.providerRepo.update({ id: found.id }, { delFlag: '1', status: '1' } as any);
    if (this.preferenceRepo?.delete) {
      await this.preferenceRepo.delete({ providerId: provider } as any);
    }
    return ResultData.ok({ success: true });
  }

  async toggleProvider(provider: string, isEnabled: boolean, _updatedBy?: string) {
    const found = await this.mustFindProvider(provider);
    await this.providerRepo.update({ id: found.id }, { enabled: !!isEnabled } as any);
    const updated = await this.mustFindProvider(provider);
    return ResultData.ok(this.serializeProvider(updated));
  }

  async createModels(models: any[]) {
    const saveModels = await this.modelRepo.save(models);
    return ResultData.ok(saveModels);
  }

  async listModels(providerId: string) {
    await this.mustFindProvider(providerId);
    const items = await this.modelRepo.find({
      where: { providerId },
      order: { sort: 'DESC', modelId: 'ASC' },
    });
    return ResultData.ok({ items, total: items.length });
  }

  async upsertModel(providerId: string, dto: Record<string, any>) {
    const provider = await this.mustFindProvider(providerId);
    const modelId = String(dto.modelId || dto.id || '').trim();
    if (!modelId) throw new BadRequestException('Model ID is required');

    const existing = await this.modelRepo.findOne({
      where: { providerId, modelId } as any,
    });

    const fields: Record<string, any> = {
      displayName: dto.displayName ?? existing?.displayName ?? modelId,
      description: dto.description ?? existing?.description ?? null,
      organization: dto.organization ?? existing?.organization ?? providerId,
      enabled: dto.enabled ?? existing?.enabled ?? true,
      sort: dto.sort ?? existing?.sort ?? 0,
      pricing: dto.pricing ?? existing?.pricing ?? null,
      parameters: dto.parameters ?? existing?.parameters ?? null,
      config: dto.config ?? existing?.config ?? { source: providerId },
      abilities: dto.abilities ?? existing?.abilities ?? null,
      contextWindowTokens: dto.contextWindowTokens ?? existing?.contextWindowTokens ?? null,
      source: dto.source ?? existing?.source ?? null,
      releasedAt: dto.releasedAt ?? existing?.releasedAt ?? null,
    };

    if (existing) {
      await this.modelRepo.update({ providerId, modelId } as any, fields as any);
      const updated = await this.modelRepo.findOne({
        where: { providerId, modelId } as any,
      });
      return ResultData.ok(updated || { ...existing, ...fields });
    }

    const entity = this.modelRepo.create({
      providerId,
      modelId,
      userId: provider.userId || this.defaultUserId,
      ...fields,
    } as any);
    const saved = await this.modelRepo.save(entity);
    return ResultData.ok(saved);
  }

  async deleteModel(providerId: string, modelId: string) {
    await this.mustFindProvider(providerId);
    await this.modelRepo.delete({ providerId, modelId } as any);
    if (this.preferenceRepo?.delete) {
      await this.preferenceRepo.delete({ providerId, modelId } as any);
    }
    return ResultData.ok({ success: true });
  }

  async syncModels(providerId: string, userId?: string) {
    const provider = await this.mustFindProvider(providerId);
    const adapter = this.adapterRegistry.resolveForProvider(provider);
    const cfg = ProviderModels[providerId];
    const apiKey = this.getDecryptedApiKey(provider);
    const fetchUrl =
      provider.settings?.modelListUrl ||
      adapter.getModelListUrl?.({
        apiKey,
        baseUrl: provider.settings?.baseUrl,
        modelListUrl: provider.settings?.modelListUrl,
      }) ||
      cfg?.modelList?.fetchUrl ||
      cfg?.modelsUrl ||
      null;

    if (!fetchUrl) throw new BadRequestException('No fetch URL configured for provider models');

    try {
      const headers: Record<string, string> = { Accept: 'application/json' };
      if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
      if (provider.settings?.headers && typeof provider.settings.headers === 'object') {
        Object.assign(headers, provider.settings.headers);
      }

      const response = await this.httpService.axiosRef({
        method: 'get',
        url: fetchUrl,
        headers,
        timeout: 10_000,
      });

      const raw = response?.data ?? [];
      const list = Array.isArray(raw) ? raw : (raw?.data ?? []);
      if (!Array.isArray(list)) throw new BadRequestException('Invalid models payload');

      const modelUserId = userId || provider.userId || this.defaultUserId;
      const incoming = list
        .map((m: any) => ({
          providerId,
          displayName: m.displayName || m.id || m.name,
          modelId: m.id || m.name,
          userId: modelUserId,
          organization: m.organization || providerId,
          description: m.description ?? '',
          enabled: true,
          sort: 0,
          pricing: m.pricing ?? null,
          parameters: m.parameters ?? null,
          abilities: m.abilities ?? null,
          contextWindowTokens: m.context_window_tokens ?? m.contextWindowTokens ?? null,
          source: m.source ?? null,
          releasedAt: m.releasedAt ?? m.released_at ?? null,
          config: m.config ?? { source: cfg?.id ?? providerId },
        }))
        .filter((m: any) => typeof m.modelId === 'string' && m.modelId.length > 0);

      const uniqMap = new Map<string, any>();
      for (const m of incoming) {
        const key = `${m.providerId}::${m.modelId}`;
        if (!uniqMap.has(key)) uniqMap.set(key, m);
      }
      const models = Array.from(uniqMap.values());

      const existing = await this.modelRepo.find({
        where: { providerId } as any,
        select: ['modelId'] as any,
      });
      const existingSet = new Set(existing.map((e) => e.modelId));
      const toInsert = models.filter((m: any) => !existingSet.has(m.modelId));

      if (toInsert.length === 0) return ResultData.ok({ imported: 0, total: models.length });
      await this.modelRepo.save(toInsert);
      return ResultData.ok({ imported: toInsert.length, total: models.length });
    } catch (error: any) {
      if (error instanceof BadRequestException && error.message === 'Invalid models payload') {
        throw error;
      }
      this.logger.warn(`syncModels failed for ${providerId}: ${error?.message || error}`);
      throw new BadRequestException(`Failed to fetch models: ${error?.message || error}`);
    }
  }

  async findAvailableModels(userId?: string) {
    const enabledProviders = (
      await this.providerRepo.find({
        where: { delFlag: '0', enabled: true } as any,
        order: { sort: 'DESC', name: 'ASC' },
      })
    ).filter((provider) => provider.enabled !== false);

    const providerIds = enabledProviders.map((provider) => provider.provider);
    let models: ProviderModelEntity[] = [];
    if (providerIds.length > 0) {
      models = (
        await this.modelRepo.find({
          where: { providerId: In(providerIds), enabled: true },
          order: { sort: 'DESC', modelId: 'ASC' },
        })
      ).filter((model) => model.enabled !== false);
    }

    const dedupedModels = new Map<string, ProviderModelEntity>();
    for (const model of models) {
      const key = `${model.providerId}::${model.modelId}`;
      const existing = dedupedModels.get(key);
      if (!existing || (userId && model.userId === userId && existing.userId !== userId)) {
        dedupedModels.set(key, model);
      }
    }

    const providers = enabledProviders
      .map((provider) => ({
        provider: provider.provider,
        name: provider.name,
        adapter: this.resolveAdapterId(provider),
        logo: provider.logo,
        description: provider.description,
        hasApiKey: !!this.getDecryptedApiKey(provider),
        models: Array.from(dedupedModels.values())
          .filter((model) => model.providerId === provider.provider)
          .map((model) => ({
            modelId: model.modelId,
            displayName: model.displayName || model.modelId,
            description: model.description,
            organization: model.organization,
            contextWindowTokens: model.contextWindowTokens,
            pricing: model.pricing,
            abilities: model.abilities,
            enabled: model.enabled,
            sort: model.sort,
          }))
          .sort((a, b) => b.sort - a.sort || a.modelId.localeCompare(b.modelId)),
      }))
      .filter((provider) => provider.models.length > 0);

    let selected: ModelSelection | null = null;
    if (userId) {
      const preference = await this.preferenceRepo.findOne({ where: { userId } });
      if (preference) {
        const matched = providers.some(
          (provider) =>
            provider.provider === preference.providerId &&
            provider.models.some((model) => model.modelId === preference.modelId),
        );
        if (matched) {
          selected = {
            provider: preference.providerId,
            model: preference.modelId,
            temperature:
              preference.temperature === null || preference.temperature === undefined
                ? null
                : Number(preference.temperature),
          };
        }
      }
    }

    return ResultData.ok({ providers, selected });
  }

  async getPreference(userId: string) {
    const preference = await this.preferenceRepo.findOne({ where: { userId } });
    if (!preference) return ResultData.ok(null);

    const provider = await this.providerRepo.findOne({
      where: { provider: preference.providerId, delFlag: '0', enabled: true } as any,
    });
    const model = provider
      ? await this.modelRepo.findOne({
          where: {
            providerId: preference.providerId,
            modelId: preference.modelId,
            enabled: true,
          } as any,
        })
      : null;

    if (!provider || !model) return ResultData.ok(null);
    return ResultData.ok({
      provider: preference.providerId,
      model: preference.modelId,
      temperature:
        preference.temperature === null || preference.temperature === undefined
          ? null
          : Number(preference.temperature),
    });
  }

  async setPreference(
    userId: string,
    dto: { provider: string; model: string; temperature?: number },
  ) {
    await this.assertAvailableModel(dto.provider, dto.model);

    const entity = this.preferenceRepo.create({
      userId,
      providerId: dto.provider,
      modelId: dto.model,
      temperature: dto.temperature ?? null,
    });
    const saved = await this.preferenceRepo.save(entity);
    return ResultData.ok({
      provider: saved.providerId,
      model: saved.modelId,
      temperature:
        saved.temperature === null || saved.temperature === undefined
          ? null
          : Number(saved.temperature),
    });
  }

  private async resolveSelection(
    userId: string,
    provider?: string,
    model?: string,
    temperature?: number,
  ): Promise<ModelSelection> {
    if (provider && model) {
      return { provider, model, temperature: temperature ?? null };
    }

    const preference = await this.preferenceRepo.findOne({ where: { userId } });

    if (provider || model) {
      if (
        preference &&
        (!provider || preference.providerId === provider) &&
        (!model || preference.modelId === model)
      ) {
        return {
          provider: provider || preference.providerId,
          model: model || preference.modelId,
          temperature: temperature ?? preference.temperature ?? null,
        };
      }
      throw new BadRequestException('Provider and model must be provided together');
    }

    if (preference) {
      try {
        await this.assertAvailableModel(preference.providerId, preference.modelId);
        return {
          provider: preference.providerId,
          model: preference.modelId,
          temperature: temperature ?? preference.temperature ?? null,
        };
      } catch {
        // Preference points to a disabled/removed model; fall back to the first available model.
      }
    }

    const available = await this.findAvailableModels(userId);
    const first = available.data.providers.flatMap((providerItem: any) =>
      providerItem.models.map((modelItem: any) => ({
        provider: providerItem.provider,
        model: modelItem.modelId,
      })),
    )[0];

    if (!first) {
      throw new BadRequestException('No AI model is configured or selected');
    }

    return {
      provider: first.provider,
      model: first.model,
      temperature: temperature ?? null,
    };
  }

  async resolveChatModel(params: ResolveChatModelParams): Promise<ResolvedChatModel> {
    const selection = await this.resolveSelection(
      params.userId,
      params.provider,
      params.model,
      params.temperature,
    );
    const { provider, model } = await this.assertAvailableModel(
      selection.provider,
      selection.model,
    );
    const apiKey = this.getDecryptedApiKey(provider);
    if (!apiKey) {
      throw new BadRequestException(
        `API key is not configured for provider "${provider.provider}"`,
      );
    }

    const adapter: ProviderAdapter = this.adapterRegistry.resolveForProvider(provider);
    const temperature = params.temperature ?? selection.temperature ?? 0;
    const llm = adapter.createChatModel({
      model: model.modelId,
      apiKey,
      baseUrl: provider.settings?.baseUrl ?? null,
      temperature,
      maxTokens: params.maxTokens,
    });

    return {
      llm,
      provider: provider.provider,
      model: model.modelId,
      providerEntity: provider,
      modelEntity: model,
      adapterId: adapter.id,
      selection: {
        provider: provider.provider,
        model: model.modelId,
        temperature,
      },
    };
  }

  async bootstrapBuiltinProviders() {
    let createdProviders = 0;
    let createdModels = 0;

    let deepseek = await this.providerRepo.findOne({ where: { provider: 'deepseek' } });
    if (!deepseek) {
      deepseek = await this.providerRepo.save({
        provider: 'deepseek',
        userId: this.defaultUserId,
        name: 'DeepSeek',
        sort: 100,
        enabled: true,
        fetchOnClient: false,
        checkModel: 'deepseek-chat',
        logo: 'https://deepseek.com/logo.png',
        description: 'DeepSeek AI 模型服务。',
        source: PROVIDER_SOURCE.BUILTIN,
        settings: {
          adapter: 'deepseek',
          baseUrl: DEFAULT_DEEPSEEK_BASE_URL,
          modelListUrl: 'https://api.deepseek.com/models',
        },
        config: null,
        delFlag: '0',
        status: '0',
      } as any);
      createdProviders += 1;
    } else if (deepseek.delFlag === '1') {
      await this.providerRepo.update({ id: deepseek.id }, { delFlag: '0', status: '0' } as any);
      createdProviders += 1;
    }

    const defaultModels = [
      {
        modelId: 'deepseek-chat',
        displayName: 'DeepSeek Chat',
        description: 'DeepSeek 通用对话模型',
        sort: 20,
      },
      {
        modelId: 'deepseek-reasoner',
        displayName: 'DeepSeek Reasoner',
        description: 'DeepSeek 推理模型',
        sort: 10,
      },
    ];

    for (const model of defaultModels) {
      const existing = await this.modelRepo.findOne({
        where: { providerId: 'deepseek', modelId: model.modelId } as any,
      });
      if (existing) continue;
      const entity = this.modelRepo.create({
        providerId: 'deepseek',
        userId: deepseek.userId || this.defaultUserId,
        ...model,
        organization: 'DeepSeek',
        enabled: true,
        pricing: null,
        parameters: null,
        abilities: null,
        contextWindowTokens: null,
        source: null,
        releasedAt: null,
        config: { source: 'deepseek' },
      } as any);
      await this.modelRepo.save(entity);
      createdModels += 1;
    }

    return ResultData.ok({ createdProviders, createdModels });
  }

  /**
   * @description Get provider by providerId for compatibility
   * @descCN 兼容旧接口：根据 providerId 获取 Provider（内部使用，包含加密配置）
   * @param providerId - Provider identifier
   * @returns Provider entity or null
   */
  async getProviderByProviderId(providerId: string) {
    const found = await this.providerRepo.findOne({
      where: { provider: providerId, delFlag: '0' } as any,
    });
    return found || null;
  }
}
