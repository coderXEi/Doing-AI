import { Repository, DataSource, SelectQueryBuilder } from 'typeorm';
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
import { HttpService } from '@nestjs/axios';
import ProviderModels from './models/index';

@Injectable()
export class ProviderService {
  private readonly logger = new Logger(ProviderService.name);
  private readonly defaultUserId = 1;

  constructor(
    @InjectRepository(ProviderEntity)
    private readonly providerRepo: Repository<ProviderEntity>,
    @InjectRepository(ProviderModelEntity)
    private readonly modelRepo: Repository<ProviderModelEntity>,
    private readonly dataSource: DataSource,
    private readonly httpService: HttpService,
  ) {}

  private resolveUserId(input?: unknown): number {
    const n = Number(input);
    if (Number.isFinite(n) && n > 0) return n;
    return this.defaultUserId;
  }

  private normalizeProviderId(raw: string): string {
    return raw
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  private baseProviderQb(userId: number): SelectQueryBuilder<ProviderEntity> {
    return this.providerRepo
      .createQueryBuilder('p')
      .where('p.del_flag = :del', { del: '0' })
      .andWhere('p.user_id = :userId', { userId });
  }

  private async mustFindProvider(provider: string, userId: number): Promise<ProviderEntity> {
    const found = await this.providerRepo.findOne({
      where: { provider, userId, delFlag: '0' as any },
    });
    if (!found) throw new NotFoundException('Provider not found');
    return found;
  }

  private assertMutable(found: ProviderEntity) {
    if (found.source === PROVIDER_SOURCE.BUILTIN) {
      throw new BadRequestException('Builtin provider is immutable');
    }
  }

  async createProvider(provider: Partial<ProviderEntity>) {
    const userId = this.resolveUserId((provider as any).userId);
    (provider as any).userId = userId;

    // ensure provider identifier exists
    const raw = (provider as any).provider || provider.name || 'provider';
    const providerId = this.normalizeProviderId(String(raw));
    if (!providerId) throw new BadRequestException('Invalid provider identifier');
    (provider as any).provider = providerId;

    // 由于实体上 provider 字段目前是全局 unique，这里按全局唯一做校验，避免 DB 唯一约束报错。
    const exists = await this.providerRepo.findOne({ where: { provider: providerId } });
    if (exists && (exists as any).delFlag === '0') {
      if ((exists as any).userId !== userId) {
        throw new ConflictException('Provider already exists');
      }
      throw new ConflictException('Provider already exists');
    }

    // 若之前被软删，复活而不是插入新记录，避免 provider 唯一约束冲突
    if (exists && (exists as any).delFlag === '1') {
      if ((exists as any).userId !== userId) {
        throw new ConflictException('Provider already exists');
      }
      await this.providerRepo.update({ id: exists.id }, {
        ...(provider as any),
        delFlag: '0',
        status: '0',
      } as any);
      const revived = await this.mustFindProvider(providerId, userId);
      return ResultData.ok(revived);
    }

    try {
      const savedProvider = await this.providerRepo.save(provider);
      return ResultData.ok(savedProvider);
    } catch (e: any) {
      this.logger.error(`createProvider failed: ${e?.message || e}`);
      throw new InternalServerErrorException('Create provider failed');
    }
  }

  /**
   * @description Find providers with pagination
   * @descCN 分页查询
   * @param param0 - Pagination and filter options ({ page, pageSize, name, enabled, userId })
   * @returns Paginated providers
   */
  async findAll({ page = 1, pageSize = 20, name, enabled, userId }: any) {
    const uid = this.resolveUserId(userId);
    const qb = this.baseProviderQb(uid);

    if (name) qb.andWhere('p.name ILIKE :name', { name: `%${name}%` });
    if (enabled !== undefined)
      qb.andWhere('p.enabled = :enabled', { enabled: enabled === 'true' || enabled === true });

    const safePage = Math.max(1, Number(page) || 1);
    const safePageSize = Math.min(100, Math.max(1, Number(pageSize) || 20));

    const total = await qb.getCount();
    const items = await qb
      .orderBy('p.sort', 'DESC')
      .addOrderBy('p.id', 'DESC')
      .offset((safePage - 1) * safePageSize)
      .limit(safePageSize)
      .getMany();

    return ResultData.ok({ items, total, page: safePage, pageSize: safePageSize });
  }

  /**
   * @description Find provider by provider identifier
   * @descCN 根据 provider 字段获取 Provider
   * @param provider - Provider identifier
   * @param userId - User id (optional)
   * @returns Provider data
   */
  async findOneByProvider(provider: string, userId?: number) {
    const uid = this.resolveUserId(userId);
    const found = await this.mustFindProvider(provider, uid);
    return ResultData.ok(found);
  }

  /**
   * @description Find provider by numeric id
   * @descCN 根据 id 获取 Provider
   * @param id - Provider numeric id
   * @param userId - User id (optional)
   * @returns Provider data
   */
  async findOneById(id: string, userId?: number) {
    const uid = this.resolveUserId(userId);
    const found = await this.providerRepo.findOne({
      where: { id, userId: uid, delFlag: '0' as any },
    });
    if (!found) throw new NotFoundException('Provider not found');
    return ResultData.ok(found);
  }

  /**
   * @description Update provider
   * @descCN 更新 provider
   * @param provider - Provider identifier
   * @param payload - Partial provider fields to update
   * @returns Updated provider
   */
  async updateProvider(provider: string, payload: Partial<ProviderEntity>) {
    const uid = this.defaultUserId;
    const found = await this.mustFindProvider(provider, uid);
    this.assertMutable(found);

    // 不允许修改关键标识/归属
    delete (payload as any).provider;
    delete (payload as any).userId;
    delete (payload as any).id;

    await this.providerRepo.update({ provider, userId: uid } as any, payload as any);
    const updated = await this.mustFindProvider(provider, uid);
    return ResultData.ok(updated);
  }

  /**
   * @description Soft delete provider
   * @descCN 软删除 provider
   * @param provider - Provider identifier
   * @param userId - User id (optional)
   * @returns Success status
   */
  async deleteProvider(provider: string, userId?: number) {
    const uid = this.resolveUserId(userId);
    const found = await this.mustFindProvider(provider, uid);
    this.assertMutable(found);

    await this.providerRepo.update(
      { provider, userId: uid } as any,
      { delFlag: '1', status: '1' } as any,
    );
    return ResultData.ok({ success: true });
  }

  /**
   * @description Toggle provider enabled status
   * @descCN 切换启用状态
   * @param provider - Provider identifier
   * @param isEnabled - Whether provider is enabled
   * @param updatedBy - User id who updates (optional)
   * @returns Updated provider
   */
  async toggleProvider(provider: string, isEnabled: boolean, updatedBy?: number) {
    const uid = this.defaultUserId;
    const found = await this.mustFindProvider(provider, uid);
    this.assertMutable(found);

    await this.providerRepo.update(
      { provider, userId: uid } as any,
      { enabled: !!isEnabled } as any,
    );
    const updated = await this.mustFindProvider(provider, uid);
    return ResultData.ok(updated);
  }

  /**
   * @description Bulk create provider models
   * @descCN 批量创建模型
   * @param models - Array of models to create
   * @returns Created models
   */
  async createModels(models) {
    const saveModels = await this.modelRepo.save(models);
    return ResultData.ok(saveModels);
  }

  /**
   * @description Sync models for a provider using its configured fetch URL
   * @descCN 根据 provider 配置里的 modelList.fetchUrl 同步模型
   * @param providerId - Provider identifier
   * @param userId - User id (optional)
   * @returns Import result with imported count
   */
  async syncModels(providerId: string, userId?: number) {
    const cfg = ProviderModels[providerId];
    if (!cfg) throw new BadRequestException('Provider models configuration not found');

    const fetchUrl = cfg.modelList?.fetchUrl || cfg.modelsUrl || null;
    if (!fetchUrl) throw new BadRequestException('No fetch URL configured for provider models');

    try {
      const response = await this.httpService.axiosRef({
        method: 'get',
        url: fetchUrl,
        headers: { Accept: 'application/json' },
        timeout: 10_000,
      });

      const raw = response?.data ?? [];
      const list = Array.isArray(raw) ? raw : (raw?.data ?? []);
      if (!Array.isArray(list)) throw new BadRequestException('Invalid models payload');

      const uid = this.resolveUserId(userId);
      const incoming = list
        .map((m: any) => ({
          providerId,
          displayName: m.displayName || m.id || m.name,
          modelId: m.id || m.name,
          userId: uid,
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
          accessedAt: null,
          config: m.config ?? { source: cfg.id ?? providerId },
        }))
        .filter((m: any) => typeof m.modelId === 'string' && m.modelId.length > 0);

      // 去重：避免同一批次重复插入
      const uniqMap = new Map<string, any>();
      for (const m of incoming) {
        const key = `${m.providerId}::${m.userId}::${m.modelId}`;
        if (!uniqMap.has(key)) uniqMap.set(key, m);
      }
      const models = Array.from(uniqMap.values());

      // 幂等：过滤已存在的 modelId
      const existing = await this.modelRepo.find({
        where: { providerId, userId: uid } as any,
        select: ['modelId'] as any,
      });
      const existingSet = new Set(existing.map((e) => e.modelId));
      const toInsert = models.filter((m: any) => !existingSet.has(m.modelId));

      if (toInsert.length === 0) return ResultData.ok({ imported: 0 });
      await this.modelRepo.save(toInsert);
      return ResultData.ok({ imported: toInsert.length });
    } catch (error: any) {
      this.logger.warn(`syncModels failed for ${providerId}: ${error?.message || error}`);
      throw new BadRequestException(`Failed to fetch models: ${error?.message || error}`);
    }
  }

  /**
   * @description Get provider by providerId for compatibility
   * @descCN 兼容旧接口：根据 providerId 获取 Provider
   * @param providerId - Provider identifier
   * @returns Provider entity or null
   */
  async getProviderByProviderId(providerId: string) {
    const found = await this.providerRepo.findOne({
      where: { provider: providerId, delFlag: '0' as any },
    });
    return found || null;
  }
}
