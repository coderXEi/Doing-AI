import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import * as crypto from 'node:crypto';
import { AccessGrantedVia, DEFAULT_TOKEN_CONFIG, StoredTokenData } from '../types';
import { AccessTokenService } from '../services/access-token.service';

// `@jest/globals` 的 `jest.fn()` 默认返回 UnknownFunction，无法推断
// mockResolvedValue 的入参类型；这里显式声明为异步函数以保留灵活的参数类型。
type AsyncMock = jest.Mock<(...args: any[]) => Promise<any>>;
const asyncMock = (): AsyncMock => jest.fn<(...args: any[]) => Promise<any>>();

const redisGet = asyncMock();
const redisSet = asyncMock();
const redisDel = asyncMock();
const redisSadd = asyncMock();
const redisSrem = asyncMock();
const redisExpire = asyncMock();
const redisSmembers = asyncMock();
const redisPttl = asyncMock();
const redisScan = asyncMock();
const redisExists = asyncMock();
const redisEval = asyncMock();
const redisTtl = asyncMock();

const redisClient = {
  get: redisGet,
  set: redisSet,
  del: redisDel,
  sadd: redisSadd,
  srem: redisSrem,
  expire: redisExpire,
  smembers: redisSmembers,
  pttl: redisPttl,
  scan: redisScan,
  exists: redisExists,
  eval: redisEval,
  ttl: redisTtl,
};

const redisService = {
  get: asyncMock(),
  set: asyncMock(),
  del: asyncMock(),
  getClient: () => redisClient,
};

const hashToken = (token: string): string =>
  crypto.createHash('sha256').update(token).digest('hex');

const buildStoredToken = (overrides: Partial<StoredTokenData> = {}): StoredTokenData => ({
  documentId: 'doc-1',
  userId: null,
  grantedVia: AccessGrantedVia.PASSWORD,
  ip: '1.1.1.1',
  userAgent: 'ua',
  createdAt: new Date().toISOString(),
  expiresAt: new Date(Date.now() + 60_000).toISOString(),
  lastSeenAt: new Date().toISOString(),
  ...overrides,
});

describe('accessTokenService', () => {
  let service: AccessTokenService;

  beforeEach(() => {
    jest.clearAllMocks();
    redisService.set.mockResolvedValue('OK');
    service = new AccessTokenService(redisService as any);
  });

  describe('generateToken', () => {
    it('stores the token, expires it with the configured TTL and indexes it', async () => {
      const params = {
        documentId: 'doc-1',
        userId: 'user-1',
        grantedVia: AccessGrantedVia.PASSWORD,
        ip: '1.1.1.1',
        userAgent: 'ua',
      };

      const token = await service.generateToken(params);

      // 32 字节随机串（64 hex）+ 16 位时间戳
      expect(token).toMatch(/^[0-9a-f]{80}$/);

      const tokenHash = hashToken(token);
      expect(redisService.set).toHaveBeenCalledWith(
        `doc_access:doc-1:${tokenHash}`,
        expect.objectContaining({
          documentId: 'doc-1',
          userId: 'user-1',
          grantedVia: AccessGrantedVia.PASSWORD,
          ip: '1.1.1.1',
          userAgent: 'ua',
        }),
        DEFAULT_TOKEN_CONFIG.ttl * 1000,
      );

      const storedData = redisService.set.mock.calls[0][1] as StoredTokenData;
      expect(new Date(storedData.createdAt).getTime()).not.toBeNaN();
      expect(new Date(storedData.expiresAt).getTime()).toBeGreaterThan(
        new Date(storedData.createdAt).getTime(),
      );

      expect(redisSadd).toHaveBeenCalledWith('doc_access_index:doc-1', tokenHash);
      expect(redisExpire).toHaveBeenCalledWith(
        'doc_access_index:doc-1',
        DEFAULT_TOKEN_CONFIG.ttl + 60,
      );
    });

    it('stores null for a missing user id', async () => {
      await service.generateToken({
        documentId: 'doc-1',
        grantedVia: AccessGrantedVia.PUBLIC,
        ip: '1.1.1.1',
        userAgent: 'ua',
      });

      expect(redisService.set.mock.calls[0][1]).toMatchObject({ userId: null });
    });

    it('still returns the token when indexing fails', async () => {
      redisSadd.mockRejectedValue(new Error('index down'));

      const token = await service.generateToken({
        documentId: 'doc-1',
        grantedVia: AccessGrantedVia.PASSWORD,
        ip: '1.1.1.1',
        userAgent: 'ua',
      });

      expect(token).toMatch(/^[0-9a-f]{80}$/);
    });

    it('rethrows when the token cannot be stored', async () => {
      const error = new Error('redis down');
      redisService.set.mockRejectedValue(error);

      await expect(
        service.generateToken({
          documentId: 'doc-1',
          grantedVia: AccessGrantedVia.PASSWORD,
          ip: '1.1.1.1',
          userAgent: 'ua',
        }),
      ).rejects.toThrow('redis down');
    });
  });

  describe('verifyToken', () => {
    it('rejects an empty token without touching Redis', async () => {
      const result = await service.verifyToken('doc-1', '', { ip: '1.1.1.1', userAgent: 'ua' });

      expect(result).toEqual({ valid: false, reason: 'invalid' });
      expect(redisService.get).not.toHaveBeenCalled();
    });

    it('returns not_found when the token does not exist', async () => {
      redisService.get.mockResolvedValue(null);

      const result = await service.verifyToken('doc-1', 'token', {
        ip: '1.1.1.1',
        userAgent: 'ua',
      });

      expect(result).toEqual({ valid: false, reason: 'not_found' });
    });

    it('treats an IP-only change as low risk instead of invalidating the token', async () => {
      redisService.get.mockResolvedValue(buildStoredToken({ ip: '1.1.1.1' }));

      const result = await service.verifyToken('doc-1', 'token', {
        ip: '2.2.2.2',
        userAgent: 'ua',
      });

      expect(result.valid).toBe(true);
      expect(result.risk).toEqual({ level: 'low', reasons: ['ip_changed'] });
    });

    it('treats a UA change as medium risk', async () => {
      redisService.get.mockResolvedValue(buildStoredToken({ userAgent: 'ua-old' }));

      const result = await service.verifyToken('doc-1', 'token', {
        ip: '1.1.1.1',
        userAgent: 'ua-new',
      });

      expect(result.valid).toBe(true);
      expect(result.risk).toEqual({ level: 'medium', reasons: ['ua_changed'] });
    });

    it('treats an IP and UA change together as medium risk', async () => {
      redisService.get.mockResolvedValue(buildStoredToken({ ip: '1.1.1.1', userAgent: 'ua-old' }));

      const result = await service.verifyToken('doc-1', 'token', {
        ip: '2.2.2.2',
        userAgent: 'ua-new',
      });

      expect(result.risk).toEqual({
        level: 'medium',
        reasons: ['ip_changed', 'ua_changed'],
      });
    });

    it('reports no risk when the environment is unchanged', async () => {
      const data = buildStoredToken();
      redisService.get.mockResolvedValue(data);

      const result = await service.verifyToken('doc-1', 'token', {
        ip: data.ip,
        userAgent: data.userAgent,
      });

      expect(result).toEqual({ valid: true, data, risk: { level: 'none', reasons: [] } });
    });

    it('returns unavailable instead of invalid when Redis cannot be read', async () => {
      redisService.get.mockRejectedValue(new Error('redis down'));

      const result = await service.verifyToken('doc-1', 'token', {
        ip: '1.1.1.1',
        userAgent: 'ua',
      });

      expect(result).toMatchObject({ valid: false, reason: 'unavailable' });
    });

    it('deletes an expired token and removes it from the index', async () => {
      redisService.get.mockResolvedValue(
        buildStoredToken({ expiresAt: new Date(Date.now() - 1_000).toISOString() }),
      );

      const result = await service.verifyToken('doc-1', 'token', {
        ip: '1.1.1.1',
        userAgent: 'ua',
      });

      const tokenHash = hashToken('token');
      expect(result).toEqual({ valid: false, reason: 'expired' });
      expect(redisService.del).toHaveBeenCalledWith(`doc_access:doc-1:${tokenHash}`);
      expect(redisSrem).toHaveBeenCalledWith('doc_access_index:doc-1', tokenHash);
    });

    it('rejects the token when the risk is critical', async () => {
      redisService.get.mockResolvedValue(buildStoredToken());
      jest.spyOn(service as any, 'assessRisk').mockReturnValue({
        level: 'critical',
        reasons: ['device_key_mismatch'],
      });

      const result = await service.verifyToken('doc-1', 'token', {
        ip: '1.1.1.1',
        userAgent: 'ua',
      });

      expect(result).toEqual({
        valid: false,
        reason: 'invalid',
        risk: { level: 'critical', reasons: ['device_key_mismatch'] },
      });
    });
  });

  describe('touchToken', () => {
    it('updates client info and refreshes the remaining TTL', async () => {
      redisService.get.mockResolvedValue(buildStoredToken({ ip: '1.1.1.1', userAgent: 'ua-old' }));
      redisPttl.mockResolvedValue(120_000);

      await service.touchToken('doc-1', 'token', { ip: '2.2.2.2', userAgent: 'ua-new' });

      const tokenHash = hashToken('token');
      expect(redisService.set).toHaveBeenCalledWith(
        `doc_access:doc-1:${tokenHash}`,
        expect.objectContaining({ ip: '2.2.2.2', userAgent: 'ua-new' }),
        120_000,
      );
    });

    it('skips the update when the token is gone', async () => {
      redisService.get.mockResolvedValue(null);

      await service.touchToken('doc-1', 'token', { ip: '2.2.2.2', userAgent: 'ua' });

      expect(redisService.set).not.toHaveBeenCalled();
    });

    it('skips the update when the TTL has already been lost', async () => {
      redisService.get.mockResolvedValue(buildStoredToken());
      redisPttl.mockResolvedValue(-1);

      await service.touchToken('doc-1', 'token', { ip: '2.2.2.2', userAgent: 'ua' });

      expect(redisService.set).not.toHaveBeenCalled();
    });

    it('ignores an empty token and Redis failures', async () => {
      await service.touchToken('doc-1', '', { ip: '2.2.2.2', userAgent: 'ua' });
      expect(redisService.get).not.toHaveBeenCalled();

      redisService.get.mockRejectedValue(new Error('redis down'));
      await expect(
        service.touchToken('doc-1', 'token', { ip: '2.2.2.2', userAgent: 'ua' }),
      ).resolves.toBeUndefined();
    });
  });

  describe('revokeToken', () => {
    it('deletes the token and removes it from the index', async () => {
      await service.revokeToken('doc-1', 'token');

      const tokenHash = hashToken('token');
      expect(redisService.del).toHaveBeenCalledWith(`doc_access:doc-1:${tokenHash}`);
      expect(redisSrem).toHaveBeenCalledWith('doc_access_index:doc-1', tokenHash);
    });

    it('does nothing without a token', async () => {
      await service.revokeToken('doc-1', '');

      expect(redisService.del).not.toHaveBeenCalled();
      expect(redisSrem).not.toHaveBeenCalled();
    });

    it('swallows Redis errors', async () => {
      redisService.del.mockRejectedValue(new Error('redis down'));

      await expect(service.revokeToken('doc-1', 'token')).resolves.toBeUndefined();
    });
  });

  describe('revokeAllTokens', () => {
    it('revokes tokens through the document index without scanning after migration', async () => {
      redisExists.mockResolvedValueOnce(1).mockResolvedValueOnce(1);
      redisSmembers.mockResolvedValue(['hash-1', 'hash-2']);

      await service.revokeAllTokens('doc-1');

      expect(redisDel).toHaveBeenCalledWith('doc_access:doc-1:hash-1', 'doc_access:doc-1:hash-2');
      expect(redisDel).toHaveBeenCalledWith('doc_access_index:doc-1');
      expect(redisScan).not.toHaveBeenCalled();
    });

    it('clears an empty index without deleting tokens', async () => {
      redisExists.mockResolvedValueOnce(1).mockResolvedValueOnce(1);
      redisSmembers.mockResolvedValue([]);

      await service.revokeAllTokens('doc-1');

      expect(redisDel).toHaveBeenCalledTimes(1);
      expect(redisDel).toHaveBeenCalledWith('doc_access_index:doc-1');
      expect(redisScan).not.toHaveBeenCalled();
    });

    it('scans legacy tokens once and records the migration marker', async () => {
      redisExists.mockResolvedValueOnce(1).mockResolvedValueOnce(0);
      redisSmembers.mockResolvedValue(['hash-1']);
      redisScan.mockResolvedValue(['0', ['doc_access:doc-1:legacy']]);

      await service.revokeAllTokens('doc-1');

      expect(redisScan).toHaveBeenCalled();
      expect(redisDel).toHaveBeenCalledWith('doc_access:doc-1:legacy');
      expect(redisSet).toHaveBeenCalledWith(
        'doc_access_index_migrated:doc-1',
        '1',
        'EX',
        DEFAULT_TOKEN_CONFIG.ttl + 86400,
      );
    });

    it('falls back to scan when the document index does not exist', async () => {
      redisExists.mockResolvedValue(0);
      redisScan.mockResolvedValue(['0', ['doc_access:doc-1:legacy']]);

      await service.revokeAllTokens('doc-1');

      expect(redisScan).toHaveBeenCalled();
      expect(redisDel).toHaveBeenCalledWith('doc_access:doc-1:legacy');
    });

    it('walks every SCAN cursor page', async () => {
      redisExists.mockResolvedValue(0);
      redisScan
        .mockResolvedValueOnce(['17', ['doc_access:doc-1:a']])
        .mockResolvedValueOnce(['0', ['doc_access:doc-1:b']]);

      await service.revokeAllTokens('doc-1');

      expect(redisScan).toHaveBeenCalledTimes(2);
      expect(redisScan).toHaveBeenCalledWith('0', 'MATCH', 'doc_access:doc-1:*', 'COUNT', 200);
      expect(redisScan).toHaveBeenCalledWith('17', 'MATCH', 'doc_access:doc-1:*', 'COUNT', 200);
      expect(redisDel).toHaveBeenCalledWith('doc_access:doc-1:a');
      expect(redisDel).toHaveBeenCalledWith('doc_access:doc-1:b');
    });

    it('does not record the migration marker when the scan fails', async () => {
      redisExists.mockResolvedValue(0);
      redisScan.mockRejectedValue(new Error('scan failed'));

      await service.revokeAllTokens('doc-1');

      expect(redisSet).not.toHaveBeenCalled();
    });
  });

  describe('checkRateLimit', () => {
    it('allows the attempt and reports the remaining count', async () => {
      redisGet.mockResolvedValue('3');

      await expect(service.checkRateLimit('doc-1', '1.1.1.1')).resolves.toEqual({
        allowed: true,
        remainingAttempts: 2,
      });
    });

    it('allows the attempt when no counter exists yet', async () => {
      redisGet.mockResolvedValue(null);

      await expect(service.checkRateLimit('doc-1', '1.1.1.1')).resolves.toEqual({
        allowed: true,
        remainingAttempts: DEFAULT_TOKEN_CONFIG.maxAttempts,
      });
    });

    it('blocks once the maximum attempts are reached', async () => {
      redisGet.mockResolvedValue(String(DEFAULT_TOKEN_CONFIG.maxAttempts));

      await expect(service.checkRateLimit('doc-1', '1.1.1.1')).resolves.toEqual({
        allowed: false,
        remainingAttempts: 0,
      });
    });

    it('treats a non-numeric counter as fresh', async () => {
      redisGet.mockResolvedValue('not-a-number');

      await expect(service.checkRateLimit('doc-1', '1.1.1.1')).resolves.toEqual({
        allowed: true,
        remainingAttempts: DEFAULT_TOKEN_CONFIG.maxAttempts,
      });
    });

    it('fails open when Redis cannot be read', async () => {
      redisGet.mockRejectedValue(new Error('redis down'));

      await expect(service.checkRateLimit('doc-1', '1.1.1.1')).resolves.toEqual({
        allowed: true,
        remainingAttempts: DEFAULT_TOKEN_CONFIG.maxAttempts,
      });
    });
  });

  describe('atomicIncrementAttempts', () => {
    it('returns the values produced by the Lua script', async () => {
      redisEval.mockResolvedValue([2, 3, 900]);

      await expect(service.atomicIncrementAttempts('doc-1', '1.1.1.1')).resolves.toEqual({
        count: 2,
        remaining: 3,
        retryAfterSeconds: 900,
      });

      expect(redisEval).toHaveBeenCalledWith(
        expect.stringContaining("redis.call('INCR', key)"),
        1,
        'doc_pwd_attempts:doc-1:1.1.1.1',
        String(DEFAULT_TOKEN_CONFIG.maxAttempts),
        String(DEFAULT_TOKEN_CONFIG.attemptsTtl),
      );
    });

    it('returns a blocked fallback when the script fails', async () => {
      redisEval.mockRejectedValue(new Error('eval failed'));

      await expect(service.atomicIncrementAttempts('doc-1', '1.1.1.1')).resolves.toEqual({
        count: 0,
        remaining: 0,
        retryAfterSeconds: 0,
      });
    });
  });

  describe('getAttemptsRemainingTtl', () => {
    it('returns the remaining lock time', async () => {
      redisTtl.mockResolvedValue(120);

      await expect(service.getAttemptsRemainingTtl('doc-1', '1.1.1.1')).resolves.toBe(120);
      expect(redisTtl).toHaveBeenCalledWith('doc_pwd_attempts:doc-1:1.1.1.1');
    });

    it('returns 0 when the key has no TTL', async () => {
      redisTtl.mockResolvedValue(-1);

      await expect(service.getAttemptsRemainingTtl('doc-1', '1.1.1.1')).resolves.toBe(0);
    });

    it('returns 0 when Redis cannot be read', async () => {
      redisTtl.mockRejectedValue(new Error('redis down'));

      await expect(service.getAttemptsRemainingTtl('doc-1', '1.1.1.1')).resolves.toBe(0);
    });
  });

  describe('resetAttempts', () => {
    it('deletes the attempts counter', async () => {
      await service.resetAttempts('doc-1', '1.1.1.1');

      expect(redisService.del).toHaveBeenCalledWith('doc_pwd_attempts:doc-1:1.1.1.1');
    });

    it('swallows Redis errors', async () => {
      redisService.del.mockRejectedValue(new Error('redis down'));

      await expect(service.resetAttempts('doc-1', '1.1.1.1')).resolves.toBeUndefined();
    });
  });
});
