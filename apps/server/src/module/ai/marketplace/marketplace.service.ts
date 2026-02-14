import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { ResultData } from 'src/common/utils/result';
import { ExtensionMarketplaceEntity } from './entities/marketplace.entity';
import { CreatePluginDto, QueryPluginDto, UpdatePluginDto } from './dto/marketplace.dto';

@Injectable()
export class MarketplaceService {
  private readonly defaultUserId = 1;

  constructor(
    @InjectRepository(ExtensionMarketplaceEntity)
    private readonly marketplaceRepo: Repository<ExtensionMarketplaceEntity>,
  ) {}

  private resolveUserId(user?: any): number {
    const candidate =
      user?.userId ?? user?.user?.userId ?? user?.id ?? user?.sub ?? this.defaultUserId;
    const parsed = Number(candidate);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
    return this.defaultUserId;
  }

  private applyFilters(
    qb: SelectQueryBuilder<ExtensionMarketplaceEntity>,
    query: QueryPluginDto,
  ): void {
    const { category, status, featured, official, search, type } = query;

    if (category) {
      qb.andWhere('p.category = :category', { category });
    }

    if (type) {
      qb.andWhere('p.type = :type', { type });
    }

    if (status) {
      qb.andWhere('p.status = :status', { status });
    }

    if (featured !== undefined) {
      qb.andWhere('p.featured = :featured', { featured: String(featured) === 'true' });
    }

    if (official !== undefined) {
      qb.andWhere('p.official = :official', { official: String(official) === 'true' });
    }

    if (search) {
      const like = `%${search}%`;
      qb.andWhere(
        '(p.name ILIKE :like OR p.displayName ILIKE :like OR p.description ILIKE :like)',
        {
          like,
        },
      );
    }
  }

  private applySorting(
    qb: SelectQueryBuilder<ExtensionMarketplaceEntity>,
    query: QueryPluginDto,
  ): void {
    const order = query.sortOrder?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    const sortMap: Record<string, string> = {
      createdAt: 'p.createdAt',
      updatedAt: 'p.updatedAt',
      downloadCount: 'p.usageCount',
      usageCount: 'p.usageCount',
      rating: 'p.rating',
      ratingCount: 'p.ratingCount',
      name: 'p.name',
    };
    const sortBy = query.sortBy && sortMap[query.sortBy] ? sortMap[query.sortBy] : 'p.createdAt';
    qb.orderBy(sortBy, order).addOrderBy('p.id', 'DESC');
  }

  async findAll(query: QueryPluginDto) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));

    const qb = this.marketplaceRepo.createQueryBuilder('p');
    this.applyFilters(qb, query);
    this.applySorting(qb, query);

    const [items, total] = await qb
      .offset((page - 1) * limit)
      .limit(limit)
      .getManyAndCount();

    return ResultData.ok({
      items: items.map((item) => this.serializeExtension(item)),
      total,
      page,
      limit,
    });
  }

  async findOne(id: string) {
    const plugin = await this.marketplaceRepo.findOne({ where: { id } });
    if (!plugin) {
      throw new NotFoundException('Extension not found');
    }
    return ResultData.ok(this.serializeExtension(plugin));
  }

  async create(createMarketplaceDto: CreatePluginDto) {
    const payload = this.toEntityPayload(createMarketplaceDto);
    const plugin = this.marketplaceRepo.create(payload);
    const saved = await this.marketplaceRepo.save(plugin);
    return ResultData.ok(this.serializeExtension(saved));
  }

  async update(id: string, updateMarketplaceDto: UpdatePluginDto) {
    const plugin = await this.marketplaceRepo.findOne({ where: { id } });
    if (!plugin) {
      throw new NotFoundException('Extension not found');
    }

    const payload = this.toEntityPayload(updateMarketplaceDto);
    await this.marketplaceRepo.update({ id }, payload);
    const updated = await this.marketplaceRepo.findOne({ where: { id } });
    return ResultData.ok(updated ? this.serializeExtension(updated) : null);
  }

  async remove(id: string) {
    const plugin = await this.marketplaceRepo.findOne({ where: { id } });
    if (!plugin) {
      throw new NotFoundException('Extension not found');
    }
    await this.marketplaceRepo.delete({ id });
    return ResultData.ok({ success: true });
  }

  /**
   * 记录扩展下载
   *
   * 注意：当前实现仅增加下载次数计数，未实现实际的文件下载功能
   * TODO: 后续可考虑实现以下功能：
   * 1. 实际的扩展文件下载
   * 2. 下载历史记录
   * 3. 防重复下载机制
   * 4. 下载权限控制
   */
  async recordDownload(id: string) {
    const plugin = await this.marketplaceRepo.findOne({ where: { id } });
    if (!plugin) {
      throw new NotFoundException('Extension not found');
    }
    const nextCount = Number(plugin.usageCount || 0) + 1;
    await this.marketplaceRepo.update({ id }, { usageCount: nextCount });
    const updated = await this.marketplaceRepo.findOne({ where: { id } });
    return ResultData.ok(updated ? this.serializeExtension(updated) : null);
  }

  async listCategories() {
    const rows = await this.marketplaceRepo
      .createQueryBuilder('p')
      .select('DISTINCT p.category', 'category')
      .where('p.category IS NOT NULL')
      .andWhere("p.category <> ''")
      .orderBy('p.category', 'ASC')
      .getRawMany<{ category: string }>();

    return ResultData.ok(rows.map((row) => row.category));
  }

  async listFeatured(limit = 8) {
    const take = Math.min(50, Math.max(1, Number(limit) || 8));
    const items = await this.marketplaceRepo.find({
      where: { featured: true },
      order: { rating: 'DESC', usageCount: 'DESC', createdAt: 'DESC' },
      take,
    });
    return ResultData.ok(items.map((item) => this.serializeExtension(item)));
  }

  async listPopular(limit = 8) {
    const take = Math.min(50, Math.max(1, Number(limit) || 8));
    const items = await this.marketplaceRepo.find({
      order: { usageCount: 'DESC', rating: 'DESC', createdAt: 'DESC' },
      take,
    });
    return ResultData.ok(items.map((item) => this.serializeExtension(item)));
  }

  async installPlugin(id: string, user?: any) {
    const plugin = await this.marketplaceRepo.findOne({ where: { id } });
    if (!plugin) {
      throw new NotFoundException('Extension not found');
    }

    const userId = this.resolveUserId(user);
    const userKey = String(userId);
    const installedUserIds = Array.isArray(plugin.installedUserIds)
      ? plugin.installedUserIds.map(String)
      : [];

    if (!installedUserIds.includes(userKey)) {
      installedUserIds.push(userKey);
      await this.marketplaceRepo.update({ id }, { installedUserIds });
    }

    return ResultData.ok({
      id: `${id}:${userKey}`,
      userId,
      pluginId: id,
      extensionId: id,
      version: plugin.version,
      status: 'installed',
      settings: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastUsedAt: null,
    });
  }

  async uninstallPlugin(id: string, user?: any) {
    const userId = this.resolveUserId(user);
    const plugin = await this.marketplaceRepo.findOne({ where: { id } });

    if (!plugin) {
      return ResultData.ok(null);
    }

    const userKey = String(userId);
    const installedUserIds = Array.isArray(plugin.installedUserIds)
      ? plugin.installedUserIds.map(String)
      : [];
    const nextIds = installedUserIds.filter((value) => value !== userKey);

    if (nextIds.length === installedUserIds.length) {
      return ResultData.ok(null);
    }

    if (nextIds.length !== installedUserIds.length) {
      await this.marketplaceRepo.update({ id }, { installedUserIds: nextIds });
    }

    return ResultData.ok({
      id: `${id}:${userKey}`,
      userId,
      pluginId: id,
      extensionId: id,
      version: plugin.version,
      status: 'uninstalled',
      settings: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastUsedAt: null,
    });
  }

  async listInstalled(query: QueryPluginDto, user?: any) {
    const userId = this.resolveUserId(user);
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const userKey = String(userId);

    const qb = this.marketplaceRepo
      .createQueryBuilder('p')
      .where('p.installedUserIds @> :userIdList', {
        userIdList: JSON.stringify([userKey]),
      });

    this.applyFilters(qb, query);
    this.applySorting(qb, query);

    const [items, total] = await qb
      .offset((page - 1) * limit)
      .limit(limit)
      .getManyAndCount();

    return ResultData.ok({
      items: items.map((item) => this.serializeExtension(item)),
      total,
      page,
      limit,
    });
  }

  private normalizeSkills(input: { skill?: string; skills?: string[] }): string[] | undefined {
    if (Array.isArray(input.skills) && input.skills.length > 0) {
      return input.skills.filter((item): item is string => typeof item === 'string' && !!item);
    }

    if (input.skill && typeof input.skill === 'string') {
      const skills = input.skill
        .split(/[,\n，]/)
        .map((item) => item.trim())
        .filter(Boolean);
      return skills.length > 0 ? skills : undefined;
    }

    return undefined;
  }

  private toEntityPayload(
    dto: Partial<CreatePluginDto & UpdatePluginDto>,
  ): Partial<ExtensionMarketplaceEntity> {
    const skills = this.normalizeSkills(dto);
    const config = dto.config ?? dto.pluginConfig ?? dto.extensionConfig;
    const usageCount = dto.downloadCount;

    const payload: Partial<ExtensionMarketplaceEntity> = {
      name: dto.name,
      displayName: dto.displayName,
      description: dto.description,
      category: dto.category,
      type: dto.type,
      version: dto.version,
      author: dto.author,
      authorUrl: dto.authorUrl,
      homepageUrl: dto.homepageUrl,
      repositoryUrl: dto.repositoryUrl,
      license: dto.license,
      tags: dto.tags,
      rating: dto.rating,
      ratingCount: dto.ratingCount,
      featured: dto.featured,
      official: dto.official,
      verified: dto.verified,
      source: dto.source,
      fewShots: dto.fewShots,
      model: dto.model,
      params: dto.params,
      provider: dto.provider,
      systemRole: dto.systemRole,
      systemPrompt: dto.systemPrompt,
      openingMessage: dto.openingMessage,
      openingQuestions: dto.openingQuestions,
      publishedAt: dto.publishedAt ? new Date(dto.publishedAt) : undefined,
      skills,
      config,
      usageCount,
    };

    return Object.fromEntries(
      Object.entries(payload).filter(([, value]) => value !== undefined),
    ) as Partial<ExtensionMarketplaceEntity>;
  }

  private serializeExtension(item: ExtensionMarketplaceEntity) {
    const skills = Array.isArray(item.skills)
      ? item.skills.filter((value): value is string => typeof value === 'string' && !!value)
      : [];

    return {
      ...item,
      usageCount: item.usageCount ?? 0,
      downloadCount: item.usageCount ?? 0,
      skill: skills.join(', '),
      skills,
      config: item.config ?? null,
      pluginConfig: item.config ?? null,
      extensionConfig: item.config ?? null,
    };
  }
}
