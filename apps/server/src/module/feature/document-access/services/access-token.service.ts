/**
 * 模块说明：文档访问 Token 服务 */

import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'node:crypto';
import { RedisService } from 'src/module/common/redis/redis.service';
import {
  AccessGrantedVia,
  DEFAULT_TOKEN_CONFIG,
  StoredTokenData,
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
   * 返回值: [newCount, remaining, retryAfterSeconds]
   * - newCount: 递增后的总尝试次数
   * - remaining: 剩余尝试次数（max - newCount，下限 0）
   * - retryAfterSeconds: 锁定剩余秒数（从 Redis TTL 读取）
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

  /**生成访问 Token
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
    const fingerprint = this.buildFingerprint(params.userAgent, params.ip);

    const data: StoredTokenData = {
      documentId: params.documentId,
      userId: params.userId ?? null,
      fingerprint,
      grantedVia: params.grantedVia,
      ip: params.ip,
      userAgent: params.userAgent,
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(expiresAt).toISOString(),
    };

    try {
      await this.redisService.set(key, data, DEFAULT_TOKEN_CONFIG.ttl * 1000);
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
   * @param documentId 文档 ID
   * @param token 原始 Token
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
      return { valid: false, reason: 'invalid' };
    }

    if (!data) {
      return { valid: false, reason: 'not_found' };
    }

    const expiresAt = data.expiresAt ? new Date(data.expiresAt).getTime() : 0;
    if (expiresAt && Date.now() > expiresAt) {
      try {
        await this.redisService.del(key);
      } catch (error) {
        this.logger.error(
          `Failed to delete expired access token for document ${documentId}`,
          (error as Error)?.stack,
        );
      }
      return { valid: false, reason: 'expired' };
    }

    const fingerprint = this.buildFingerprint(clientInfo.userAgent, clientInfo.ip);
    if (data.fingerprint && data.fingerprint !== fingerprint) {
      return { valid: false, reason: 'invalid' };
    }
    if (data.ip && data.ip !== clientInfo.ip) {
      return { valid: false, reason: 'invalid' };
    }
    if (data.userAgent && data.userAgent !== clientInfo.userAgent) {
      return { valid: false, reason: 'invalid' };
    }

    return { valid: true, data };
  }

  /**
   * 撤销单个 Token
   * @param documentId 文档 ID
   * @param token 原始 Token
   */
  async revokeToken(documentId: string, token: string): Promise<void> {
    if (!token) return;
    const tokenHash = this.hashToken(token);
    const key = this.buildTokenKey(documentId, tokenHash);
    try {
      await this.redisService.del(key);
    } catch (error) {
      this.logger.error(
        `Failed to revoke access token for document ${documentId}`,
        (error as Error)?.stack,
      );
    }
  }

  /**
   * 撤销某文档的全部 Token
   * @param documentId 文档 ID
   */
  async revokeAllTokens(documentId: string): Promise<void> {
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
    } catch (error) {
      this.logger.error(
        `Failed to revoke all access tokens for document ${documentId}`,
        (error as Error)?.stack,
      );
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
   *
   * 使用 Lua 脚本将 INCR + EXPIRE + remaining 计算 + TTL 读取合并为单次原子操作，
   * 解决并发请求下 checkRateLimit 与 incrementAttempts 之间的竞态问题。
   *
   * @param documentId 文档 ID
   * @param ip 请求 IP
   * @returns 包含 count（总尝试次数）、remaining（剩余次数）、retryAfterSeconds（锁定剩余秒数）的对象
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
   * 当密码尝试次数达到上限后，从 Redis TTL 读取实际剩余锁定时间
   * @param documentId 文档 ID
   * @param ip 请求 IP
   * @returns 剩余秒数（未锁定时返回 0）
   */
  async getAttemptsRemainingTtl(documentId: string, ip: string): Promise<number> {
    const key = this.buildAttemptsKey(documentId, ip);
    try {
      const ttl = await this.redisService.getClient().ttl(key);
      // ttl = -1 表示 key 存在但无过期时间，-2 表示 key 不存在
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
   * 计算 Token 哈希
   * @param token 原始 Token
   */
  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  /**
   * 构建设备指纹当客户端信息用于增强安全性
   * @param userAgent User-Agent ��Ϣ
   * @param ip 请求 IP
   */
  private buildFingerprint(userAgent: string, ip: string): string {
    return crypto.createHash('sha256').update(`${userAgent}|${ip}`).digest('hex');
  }

  /**
   *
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
   * 构建尝试次数 Redis Key
   * @param documentId 文档 ID
   * @param ip 请求 IP
   */
  private buildAttemptsKey(documentId: string, ip: string): string {
    return `doc_pwd_attempts:${documentId}:${ip}`;
  }
}
