/**
 * 模块说明：文档访�?Token 服务�? */

import { Injectable } from '@nestjs/common';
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

    await this.redisService.set(key, data, DEFAULT_TOKEN_CONFIG.ttl * 1000);
    return token;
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
    const data = (await this.redisService.get(key)) as StoredTokenData | null;

    if (!data) {
      return { valid: false, reason: 'not_found' };
    }

    const expiresAt = data.expiresAt ? new Date(data.expiresAt).getTime() : 0;
    if (expiresAt && Date.now() > expiresAt) {
      await this.redisService.del(key);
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
    await this.redisService.del(key);
  }

  /**
   * 撤销某文档的全部 Token
   * @param documentId 文档 ID
   */
  async revokeAllTokens(documentId: string): Promise<void> {
    const client = this.redisService.getClient();
    const pattern = `doc_access:${documentId}:*`;
    let cursor = '0';

    do {
      const [nextCursor, keys] = await client.scan(cursor, 'MATCH', pattern, 'COUNT', 200);
      if (keys && keys.length > 0) {
        await client.del(...keys);
      }
      cursor = nextCursor;
    } while (cursor !== '0');
  }

  /**
   * 检查暴力破解限�?   * @param documentId 文档 ID
   * @param ip 请求 IP
   */
  async checkRateLimit(
    documentId: string,
    ip: string,
  ): Promise<{ allowed: boolean; remainingAttempts: number }> {
    const key = this.buildAttemptsKey(documentId, ip);
    const currentRaw = await this.redisService.getClient().get(key);
    const current = currentRaw ? Number.parseInt(currentRaw, 10) : 0;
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
   * 增加密码尝试次数
   * @param documentId 文档 ID
   * @param ip 请求 IP
   */
  async incrementAttempts(documentId: string, ip: string): Promise<number> {
    const key = this.buildAttemptsKey(documentId, ip);
    const count = await this.redisService.getClient().incr(key);
    if (count === 1) {
      await this.redisService.getClient().expire(key, DEFAULT_TOKEN_CONFIG.attemptsTtl);
    }
    return count;
  }

  /**
   * 重置密码尝试次数
   * @param documentId 文档 ID
   * @param ip 请求 IP
   */
  async resetAttempts(documentId: string, ip: string): Promise<void> {
    const key = this.buildAttemptsKey(documentId, ip);
    await this.redisService.del(key);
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
