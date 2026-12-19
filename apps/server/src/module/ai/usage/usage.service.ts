import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { ResultData } from 'src/common/utils/result';
import { AiUsageLogEntity, AiUsageStatus } from './entities/usage-log.entity';

export interface RecordUsageInput {
  userId: string;
  provider: string;
  model: string;
  sessionId?: string | null;
  chatId?: string | null;
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
  pricing?: Record<string, any> | null;
  latencyMs?: number | null;
  status?: AiUsageStatus | string;
  errorMessage?: string | null;
  metadata?: Record<string, any> | null;
}

export interface UsageSummary {
  calls: number;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  cost: number;
}

@Injectable()
export class UsageService {
  private readonly logger = new Logger(UsageService.name);

  constructor(
    @InjectRepository(AiUsageLogEntity)
    private readonly usageRepo: Repository<AiUsageLogEntity>,
  ) {}

  private toNonNegativeInt(value: unknown): number {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
  }

  private toNumber(value: unknown): number {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }

  private computeCost(
    promptTokens: number,
    completionTokens: number,
    pricing?: Record<string, any> | null,
  ): { cost: number; currency: string } {
    const raw = pricing || {};
    const inputPer1M = this.toNumber(
      raw.inputPer1M ?? raw.promptPer1M ?? raw.input_price_per_1m ?? raw.prompt_per_1m,
    );
    const outputPer1M = this.toNumber(
      raw.outputPer1M ?? raw.completionPer1M ?? raw.output_price_per_1m ?? raw.completion_per_1m,
    );
    const cost = (promptTokens * inputPer1M + completionTokens * outputPer1M) / 1_000_000;
    const currency =
      typeof raw.currency === 'string' && raw.currency.trim()
        ? raw.currency.trim().toUpperCase()
        : 'USD';

    return { cost: Number(cost.toFixed(6)), currency };
  }

  async recordUsage(input: RecordUsageInput) {
    try {
      const promptTokens = this.toNonNegativeInt(input.promptTokens);
      const completionTokens = this.toNonNegativeInt(input.completionTokens);
      const explicitTotal = this.toNonNegativeInt(input.totalTokens);
      const totalTokens = explicitTotal || promptTokens + completionTokens;
      const { cost, currency } = this.computeCost(promptTokens, completionTokens, input.pricing);

      const entity = this.usageRepo.create({
        userId: input.userId,
        provider: input.provider || '',
        model: input.model || '',
        sessionId: input.sessionId ?? null,
        chatId: input.chatId ?? null,
        promptTokens,
        completionTokens,
        totalTokens,
        cost,
        currency,
        status: input.status || AiUsageStatus.SUCCESS,
        latencyMs:
          input.latencyMs === undefined || input.latencyMs === null
            ? null
            : this.toNonNegativeInt(input.latencyMs),
        errorMessage: input.errorMessage ?? null,
        metadata: input.metadata ?? null,
      });

      return await this.usageRepo.save(entity);
    } catch (error) {
      this.logger.warn(
        `Failed to record AI usage for ${input.provider}/${input.model}: ${
          (error as Error)?.message || error
        }`,
      );
      return null;
    }
  }

  private applyFilters(
    qb: SelectQueryBuilder<AiUsageLogEntity>,
    query: Record<string, any>,
    userId: string,
    all: boolean,
  ) {
    if (!all) {
      qb.andWhere('u.user_id = :userId', { userId });
    }
    if (query.provider) qb.andWhere('u.provider = :provider', { provider: query.provider });
    if (query.model) qb.andWhere('u.model = :model', { model: query.model });
    if (query.status) qb.andWhere('u.status = :status', { status: query.status });
    if (query.userId && all)
      qb.andWhere('u.user_id = :filterUserId', { filterUserId: query.userId });

    const startTime = query.startTime || query.beginTime;
    const endTime = query.endTime;
    if (startTime) qb.andWhere('u.created_at >= :startTime', { startTime });
    if (endTime) qb.andWhere('u.created_at <= :endTime', { endTime });
    return qb;
  }

  private async getSummary(
    query: Record<string, any>,
    userId: string,
    all: boolean,
  ): Promise<UsageSummary> {
    const raw = await this.applyFilters(
      this.usageRepo
        .createQueryBuilder('u')
        .select('COUNT(*)', 'calls')
        .addSelect('COALESCE(SUM(u.prompt_tokens), 0)', 'prompt_tokens')
        .addSelect('COALESCE(SUM(u.completion_tokens), 0)', 'completion_tokens')
        .addSelect('COALESCE(SUM(u.total_tokens), 0)', 'total_tokens')
        .addSelect('COALESCE(SUM(u.cost), 0)', 'cost'),
      query,
      userId,
      all,
    ).getRawOne();

    return {
      calls: Number(raw?.calls) || 0,
      promptTokens: Number(raw?.prompt_tokens) || 0,
      completionTokens: Number(raw?.completion_tokens) || 0,
      totalTokens: Number(raw?.total_tokens) || 0,
      cost: Number(raw?.cost) || 0,
    };
  }

  async listUsage(query: Record<string, any>, userId: string, all = false) {
    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 20));

    const qb = this.applyFilters(this.usageRepo.createQueryBuilder('u'), query, userId, all)
      .orderBy('u.created_at', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize);

    const [items, total] = await qb.getManyAndCount();
    const summary = await this.getSummary(query, userId, all);

    return ResultData.ok({ items, total, page, pageSize, summary });
  }
}
