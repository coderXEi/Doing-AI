import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'node:crypto';
import { RedisService } from 'src/module/common/redis/redis.service';
import {
  AccessGrantedVia,
  DEFAULT_TOKEN_CONFIG,
  StoredTokenData,
  TokenRisk,
  TokenRiskReason,
  TokenVerifyResult,
} from 'src/module/feature/document-access/types';

/**
 * 文档访问 Token 服务
 */
@Injectable()
export class AccessTokenService {
  private readonly logger = new Logger(AccessTokenService.name);

  /**
   * Lua 脚本：原子递增尝试次数并返回剩余信息
   *
   * 将 INCR + EXPIRE + 计算 remaining + 获取 TTL 合并为一个原子操作，
   * 避免并发请求在 checkRateLimit（GET）和 incrementAttempts（INCR）之间产生竞态。
   *
   * 返回值 [newCount, remaining, retryAfterSeconds]
   */
  private static readonly ATOMIC_INCREMENT_SCRIPT = `
    local key = KEYS[1]
    local max = tonumber(ARGV[1])
    local ttl = tonumber(ARGV[2])

    local new_count = redis.call('INCR', key)
    if new_count == 1 then
      redis.call('EXPIRE', key, ttl)
    end

    local remaining = math.max(max - new_count, 0)
    local remaining_ttl = redis.call('TTL', key)

    return {new_count, remaining, remaining_ttl > 0 and remaining_ttl or 0}
  `;

  constructor(private readonly redisService: RedisService) {}

  /**
   * 生成访问 Token
   * @param documentId 文档 ID
   * @param userId 用户 ID（可选）
   * @param grantedVia 访问授权方式
   * @param ip 请求 IP
   * @param userAgent 请求 User-Agent
   * @returns 生成的访问 Token
   */
  async generateToken(params: {
    documentId: string;
    userId?: string;
    grantedVia: AccessGrantedVia;
    ip: string;
    userAgent: string;
  }): Promise<string> {
    const tokenRandom = crypto.randomBytes(32).toString('hex');
    const tokenTimestamp = this.buildTimestampHex();
    const token = `${tokenRandom}${tokenTimestamp}`;
    const tokenHash = this.hashToken(token);
    const key = this.buildTokenKey(params.documentId, tokenHash);
    const now = Date.now();
    const expiresAt = now + DEFAULT_TOKEN_CONFIG.ttl * 1000;

    const data: StoredTokenData = {
      documentId: params.documentId,
      userId: params.userId ?? null,
      grantedVia: params.grantedVia,
      ip: params.ip,
      userAgent: params.userAgent,
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(expiresAt).toISOString(),
      lastSeenAt: new Date(now).toISOString(),
    };

    try {
      await this.redisService.set(key, data, DEFAULT_TOKEN_CONFIG.ttl * 1000);
      await this.addTokenToIndex(params.documentId, tokenHash);
      return token;
    } catch (error) {
      this.logger.error(
        `Failed to store access token for document ${params.documentId}`,
        (error as Error)?.stack,
      );
      throw error;
    }
  }

  /**
   * 校验访问 Token
   *
   * Token 的真实性（存在、未过期）决定 valid；IP/UA 只产生风险等级，
   * 由 TokenChecker 根据风险等级决定放行、重新验证或拒绝。
   *
   * @param documentId 文档 ID
   * @param token 原始 Token
   * @param clientInfo 客户端环境信息
   */
  async verifyToken(
    documentId: string,
    token: string,
    clientInfo: { ip: string; userAgent: string },
  ): Promise<TokenVerifyResult> {
    if (!token) {
      return { valid: false, reason: 'invalid' };
    }

    const tokenHash = this.hashToken(token);
    const key = this.buildTokenKey(documentId, tokenHash);
    let data: StoredTokenData | null = null;
    try {
      data = (await this.redisService.get(key)) as StoredTokenData | null;
    } catch (error) {
      this.logger.error(
        `Failed to fetch access token for document ${documentId}`,
        (error as Error)?.stack,
      );
      return { valid: false, reason: 'unavailable' };
    }

    if (!data) {
      return { valid: false, reason: 'not_found' };
    }

    const expiresAt = data.expiresAt ? new Date(data.expiresAt).getTime() : 0;
    if (expiresAt && Date.now() > expiresAt) {
      try {
        await this.redisService.del(key);
        await this.removeTokenFromIndex(documentId, tokenHash);
      } catch (error) {
        this.logger.error(
          `Failed to delete expired access token for document ${documentId}`,
          (error as Error)?.stack,
        );
      }
      return { valid: false, reason: 'expired' };
    }

    const risk = this.assessRisk(data, clientInfo);

    if (risk.level === 'critical') {
      return { valid: false, reason: 'invalid', risk };
    }

    return { valid: true, data, risk };
  }

  /**
   * 记录一次成功访问，用于审计和后续滚动续期。
   * 只更新最近访问时间，不延长 Token 绝对有效期。
   */
  async touchToken(
    documentId: string,
    token: string,
    clientInfo: { ip: string; userAgent: string },
  ): Promise<void> {
    if (!token) return;
    const tokenHash = this.hashToken(token);
    const key = this.buildTokenKey(documentId, tokenHash);

    try {
      const data = (await this.redisService.get(key)) as StoredTokenData | null;
      if (!data) return;

      data.ip = clientInfo.ip;
      data.userAgent = clientInfo.userAgent;
      data.lastSeenAt = new Date().toISOString();

      const ttl = await this.redisService.getClient().pttl(key);
      if (ttl > 0) {
        await this.redisService.set(key, data, ttl);
      }
    } catch (error) {
      this.logger.error(
        `Failed to touch access token for document ${documentId}`,
        (error as Error)?.stack,
      );
    }
  }

  /**
   * 吊销单个 Token
   * @param documentId 文档 ID
   * @param token 原始 Token
   */
  async revokeToken(documentId: string, token: string): Promise<void> {
    if (!token) return;
    const tokenHash = this.hashToken(token);
    const key = this.buildTokenKey(documentId, tokenHash);
    try {
      await this.redisService.del(key);
      await this.removeTokenFromIndex(documentId, tokenHash);
    } catch (error) {
      this.logger.error(
        `Failed to revoke access token for document ${documentId}`,
        (error as Error)?.stack,
      );
    }
  }

  /**
   * 吊销某文档的全部 Token
   *
   * 优先使用文档级索引，避免 SCAN 全库；索引缺失时回退到旧数据扫描，
   * 保证历史 Token 也能被正确吊销。
   *
   * @param documentId 文档 ID
   */
  async revokeAllTokens(documentId: string): Promise<void> {
    const client = this.redisService.getClient();
    const indexKey = this.buildTokenIndexKey(documentId);
    const migrationKey = this.buildTokenIndexMigrationKey(documentId);

    try {
      // 索引存在时直接按文档吊销，不再 SCAN 全库。
      if (await client.exists(indexKey)) {
        const tokenHashes = await client.smembers(indexKey);
        if (tokenHashes.length > 0) {
          const tokenKeys = tokenHashes.map((tokenHash) =>
            this.buildTokenKey(documentId, tokenHash),
          );
          await client.del(...tokenKeys);
        }
        await client.del(indexKey);
      }
    } catch (error) {
      this.logger.error(
        `Failed to revoke access tokens from index for document ${documentId}`,
        (error as Error)?.stack,
      );
    }

    // 索引上线前签发的历史 Token 没有索引记录。首次吊销时扫描一次并打迁移标记，
    // 之后只走索引，不再对每次改密执行 SCAN。
    try {
      if (!(await client.exists(migrationKey))) {
        const migrated = await this.revokeAllTokensByScan(documentId);
        if (migrated) {
          await client.set(migrationKey, '1', 'EX', DEFAULT_TOKEN_CONFIG.ttl + 86400);
        }
      }
    } catch (error) {
      this.logger.error(
        `Failed to migrate access token index for document ${documentId}`,
        (error as Error)?.stack,
      );
    }
  }

  /**
   * 兼容历史数据：扫描并删除该文档的所有 Token Key
   * @returns 扫描是否完整成功
   */
  private async revokeAllTokensByScan(documentId: string): Promise<boolean> {
    const client = this.redisService.getClient();
    const pattern = `doc_access:${documentId}:*`;
    let cursor = '0';

    try {
      do {
        const [nextCursor, keys] = await client.scan(cursor, 'MATCH', pattern, 'COUNT', 200);
        if (keys && keys.length > 0) {
          await client.del(...keys);
        }
        cursor = nextCursor;
      } while (cursor !== '0');
      return true;
    } catch (error) {
      this.logger.error(
        `Failed to scan access tokens for document ${documentId}`,
        (error as Error)?.stack,
      );
      return false;
    }
  }

  /**
   * 检查暴力破解限制
   * @param documentId 文档 ID
   * @param ip 请求 IP
   */
  async checkRateLimit(
    documentId: string,
    ip: string,
  ): Promise<{ allowed: boolean; remainingAttempts: number }> {
    const key = this.buildAttemptsKey(documentId, ip);
    let current = 0;
    try {
      const currentRaw = await this.redisService.getClient().get(key);
      current = currentRaw ? Number.parseInt(currentRaw, 10) : 0;
    } catch (error) {
      this.logger.error(
        `Failed to read rate limit counter for document ${documentId}`,
        (error as Error)?.stack,
      );
      return { allowed: true, remainingAttempts: DEFAULT_TOKEN_CONFIG.maxAttempts };
    }
    const max = DEFAULT_TOKEN_CONFIG.maxAttempts;

    if (Number.isNaN(current) || current < max) {
      return {
        allowed: true,
        remainingAttempts: Math.max(max - (Number.isNaN(current) ? 0 : current), 0),
      };
    }

    return { allowed: false, remainingAttempts: 0 };
  }

  /**
   * 原子递增密码尝试次数
   * @param documentId 文档 ID
   * @param ip 请求 IP
   */
  async atomicIncrementAttempts(
    documentId: string,
    ip: string,
  ): Promise<{ count: number; remaining: number; retryAfterSeconds: number }> {
    const key = this.buildAttemptsKey(documentId, ip);
    try {
      const result = (await this.redisService
        .getClient()
        .eval(
          AccessTokenService.ATOMIC_INCREMENT_SCRIPT,
          1,
          key,
          DEFAULT_TOKEN_CONFIG.maxAttempts.toString(),
          DEFAULT_TOKEN_CONFIG.attemptsTtl.toString(),
        )) as number[];

      return {
        count: result[0],
        remaining: result[1],
        retryAfterSeconds: result[2],
      };
    } catch (error) {
      this.logger.error(
        `Failed to atomically increment attempts for document ${documentId}`,
        (error as Error)?.stack,
      );
      return { count: 0, remaining: 0, retryAfterSeconds: 0 };
    }
  }

  /**
   * 获取锁定剩余秒数
   * @param documentId 文档 ID
   * @param ip 请求 IP
   */
  async getAttemptsRemainingTtl(documentId: string, ip: string): Promise<number> {
    const key = this.buildAttemptsKey(documentId, ip);
    try {
      const ttl = await this.redisService.getClient().ttl(key);
      return ttl > 0 ? ttl : 0;
    } catch (error) {
      this.logger.error(
        `Failed to get attempts TTL for document ${documentId}`,
        (error as Error)?.stack,
      );
      return 0;
    }
  }

  /**
   * 重置密码尝试次数
   * @param documentId 文档 ID
   * @param ip 请求 IP
   */
  async resetAttempts(documentId: string, ip: string): Promise<void> {
    const key = this.buildAttemptsKey(documentId, ip);
    try {
      await this.redisService.del(key);
    } catch (error) {
      this.logger.error(
        `Failed to reset rate limit counter for document ${documentId}`,
        (error as Error)?.stack,
      );
    }
  }

  /**
   * 评估 Token 使用环境的风险
   *
   * IP/UA 仅作为信号：
   * - 仅 IP 变化 → low，可直接放行并记录
   * - UA 变化或 IP+UA 同时变化 → medium，要求重新验证
   * - 未来接入设备密钥后，设备密钥不匹配 → critical
   */
  private assessRisk(
    data: StoredTokenData,
    clientInfo: { ip: string; userAgent: string },
  ): TokenRisk {
    const reasons: TokenRiskReason[] = [];

    const ipChanged = !!data.ip && data.ip !== clientInfo.ip;
    const uaChanged = !!data.userAgent && data.userAgent !== clientInfo.userAgent;

    if (ipChanged) reasons.push('ip_changed');
    if (uaChanged) reasons.push('ua_changed');

    if (!ipChanged && !uaChanged) {
      return { level: 'none', reasons };
    }

    if (ipChanged && !uaChanged) {
      return { level: 'low', reasons };
    }

    return { level: 'medium', reasons };
  }

  /**
   * 计算 Token 哈希
   * @param token 原始 Token
   */
  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  /**
   * 构建 Token 时间戳
   */
  private buildTimestampHex(): string {
    return BigInt(Date.now()).toString(16).padStart(16, '0');
  }

  /**
   * 构建 Token Redis Key
   * @param documentId 文档 ID
   * @param tokenHash Token 哈希
   */
  private buildTokenKey(documentId: string, tokenHash: string): string {
    return `doc_access:${documentId}:${tokenHash}`;
  }

  /**
   * 构建文档级 Token 索引 Key
   * @param documentId 文档 ID
   */
  private buildTokenIndexKey(documentId: string): string {
    return `doc_access_index:${documentId}`;
  }

  /**
   * 构建历史 Token 索引迁移标记 Key
   * @param documentId 文档 ID
   */
  private buildTokenIndexMigrationKey(documentId: string): string {
    return `doc_access_index_migrated:${documentId}`;
  }

  /**
   * 将 Token 哈希加入文档级索引
   */
  private async addTokenToIndex(documentId: string, tokenHash: string): Promise<void> {
    try {
      const client = this.redisService.getClient();
      const indexKey = this.buildTokenIndexKey(documentId);
      await client.sadd(indexKey, tokenHash);
      await client.expire(indexKey, DEFAULT_TOKEN_CONFIG.ttl + 60);
    } catch (error) {
      this.logger.warn(
        `Failed to index access token for document ${documentId}: ${(error as Error)?.message}`,
      );
    }
  }

  /**
   * 从文档级索引移除 Token 哈希
   */
  private async removeTokenFromIndex(documentId: string, tokenHash: string): Promise<void> {
    try {
      await this.redisService.getClient().srem(this.buildTokenIndexKey(documentId), tokenHash);
    } catch (error) {
      this.logger.warn(
        `Failed to remove access token from index for document ${documentId}: ${(error as Error)?.message}`,
      );
    }
  }

  /**
   * 构建尝试次数 Redis Key
   * @param documentId 文档 ID
   * @param ip 请求 IP
   */
  private buildAttemptsKey(documentId: string, ip: string): string {
    return `doc_pwd_attempts:${documentId}:${ip}`;
  }
}
