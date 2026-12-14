import { AccessCode, AccessGrantedVia } from '../types';
import { AccessTokenService } from '../services/access-token.service';
import { TokenChecker } from './token.checker';

const document = {
  id: 'doc-1',
  title: 'Test',
  content: null,
  createdBy: 'owner',
  updatedAt: new Date(),
  author: { id: 'owner', name: 'Owner' },
};

const baseCtx = {
  documentId: 'doc-1',
  cookieToken: 'token',
  ip: '10.0.0.1',
  userAgent: 'ua',
};

const protectedSettings = {
  exists: true,
  id: 'doc-1',
  documentId: 'doc-1',
  isPublic: true,
  shareScope: 'public_all' as const,
  passwordHash: 'hash',
  passwordHint: null,
  createdAt: null,
  updatedAt: null,
  createdBy: 'owner',
};

const publicSettings = { ...protectedSettings, passwordHash: null };

describe('tokenChecker', () => {
  let accessTokenService: jest.Mocked<Pick<AccessTokenService, 'verifyToken' | 'touchToken'>>;
  let checker: TokenChecker;

  beforeEach(() => {
    accessTokenService = {
      verifyToken: jest.fn(),
      touchToken: jest.fn(),
    };
    checker = new TokenChecker(accessTokenService as unknown as AccessTokenService);
  });

  it('grants access when the environment is unchanged', async () => {
    accessTokenService.verifyToken.mockResolvedValue({
      valid: true,
      risk: { level: 'none', reasons: [] },
    });

    const result = await checker.check(baseCtx, document, protectedSettings);

    expect(result).toMatchObject({
      accessible: true,
      code: AccessCode.GRANTED,
      grantedVia: AccessGrantedVia.TOKEN,
    });
  });

  it('grants and records a low-risk IP change instead of requiring the password', async () => {
    accessTokenService.verifyToken.mockResolvedValue({
      valid: true,
      risk: { level: 'low', reasons: ['ip_changed'] },
    });

    const result = await checker.check(baseCtx, document, protectedSettings);

    expect(result?.accessible).toBe(true);
    expect(accessTokenService.touchToken).toHaveBeenCalledWith('doc-1', 'token', {
      ip: '10.0.0.1',
      userAgent: 'ua',
    });
  });

  it('defers to the password checker when a password is being submitted', async () => {
    accessTokenService.verifyToken.mockResolvedValue({
      valid: true,
      risk: { level: 'medium', reasons: ['ua_changed'] },
    });

    const result = await checker.check(
      { ...baseCtx, password: 'secret' },
      document,
      protectedSettings,
    );

    expect(result).toBeNull();
    expect(accessTokenService.verifyToken).not.toHaveBeenCalled();
  });

  it('requires re-verification when the UA changes', async () => {
    accessTokenService.verifyToken.mockResolvedValue({
      valid: true,
      risk: { level: 'medium', reasons: ['ua_changed'] },
    });

    const result = await checker.check(baseCtx, document, protectedSettings);

    expect(result).toMatchObject({
      accessible: false,
      code: AccessCode.REVERIFY_REQUIRED,
    });
    expect(accessTokenService.touchToken).not.toHaveBeenCalled();
  });

  it('returns TOKEN_EXPIRED for an expired token', async () => {
    accessTokenService.verifyToken.mockResolvedValue({
      valid: false,
      reason: 'expired',
    });

    const result = await checker.check(baseCtx, document, protectedSettings);

    expect(result).toMatchObject({
      accessible: false,
      code: AccessCode.TOKEN_EXPIRED,
    });
  });

  it('does not require a token for documents without a password', async () => {
    accessTokenService.verifyToken.mockResolvedValue({
      valid: true,
      risk: { level: 'medium', reasons: ['ua_changed'] },
    });

    const result = await checker.check(baseCtx, document, publicSettings);

    expect(result).toBeNull();
    expect(accessTokenService.verifyToken).not.toHaveBeenCalled();
  });

  it('does not treat a missing token as a network change', async () => {
    accessTokenService.verifyToken.mockResolvedValue({
      valid: false,
      reason: 'not_found',
    });

    const result = await checker.check(baseCtx, document, protectedSettings);

    expect(result).toBeNull();
  });

  it('rejects a critical-risk credential', async () => {
    accessTokenService.verifyToken.mockResolvedValue({
      valid: false,
      reason: 'invalid',
      risk: { level: 'critical', reasons: ['device_key_mismatch'] },
    });

    const result = await checker.check(baseCtx, document, protectedSettings);

    expect(result).toMatchObject({
      accessible: false,
      code: AccessCode.TOKEN_REJECTED,
    });
  });

  it('reports a server error instead of clearing the cookie when Redis is unavailable', async () => {
    accessTokenService.verifyToken.mockResolvedValue({
      valid: false,
      reason: 'unavailable',
    });

    const result = await checker.check(baseCtx, document, protectedSettings);

    expect(result).toMatchObject({
      accessible: false,
      code: AccessCode.SERVER_ERROR,
    });
  });
});
