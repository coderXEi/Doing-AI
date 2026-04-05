import { PasswordChecker } from './password.checker';
import {
  AccessCode,
  AccessContext,
  AccessGrantedVia,
  DocumentEntity,
  ShareSettingsEntity,
} from '../types';
import { AccessTokenService } from '../services/access-token.service';
import { ShareSettingsService } from '../services/share-settings.service';

describe('passwordChecker', () => {
  let checker: PasswordChecker;
  let accessTokenService: jest.Mocked<
    Pick<
      AccessTokenService,
      'checkRateLimit' | 'incrementAttempts' | 'resetAttempts' | 'generateToken'
    >
  >;
  let shareSettingsService: jest.Mocked<Pick<ShareSettingsService, 'verifyPassword'>>;

  const document: DocumentEntity = {
    id: 'doc-1',
    title: 'Doc',
    content: null,
    icon: '📄',
    createdBy: 'owner-1',
    updatedAt: new Date('2026-04-05T00:00:00.000Z'),
    author: {
      id: 'owner-1',
      name: 'Owner',
    },
  };

  const settings: ShareSettingsEntity = {
    exists: true,
    id: 'doc-1',
    documentId: 'doc-1',
    isPublic: true,
    shareScope: 'public_all',
    passwordHash: 'hashed',
    passwordHint: 'hint',
    createdAt: new Date('2026-04-05T00:00:00.000Z'),
    updatedAt: new Date('2026-04-05T00:00:00.000Z'),
    createdBy: 'owner-1',
  };

  beforeEach(() => {
    accessTokenService = {
      checkRateLimit: jest.fn(),
      incrementAttempts: jest.fn(),
      resetAttempts: jest.fn(),
      generateToken: jest.fn(),
    };
    shareSettingsService = {
      verifyPassword: jest.fn(),
    };
    checker = new PasswordChecker(
      accessTokenService as unknown as AccessTokenService,
      shareSettingsService as unknown as ShareSettingsService,
    );
  });

  it('returns null when the document does not enable password protection', async () => {
    const result = await checker.check(
      { documentId: 'doc-1', ip: '127.0.0.1', userAgent: 'jest' },
      document,
      { ...settings, passwordHash: null },
    );

    expect(result).toBeNull();
  });

  it('requires a password before attempting verification', async () => {
    const result = await checker.check(
      { documentId: 'doc-1', ip: '127.0.0.1', userAgent: 'jest' },
      document,
      settings,
    );

    expect(result?.code).toBe(AccessCode.PASSWORD_REQUIRED);
    expect(accessTokenService.checkRateLimit).not.toHaveBeenCalled();
  });

  it('returns rate limited when attempts are exhausted', async () => {
    accessTokenService.checkRateLimit.mockResolvedValue({ allowed: false, remainingAttempts: 0 });

    const result = await checker.check(
      { documentId: 'doc-1', password: 'wrong', ip: '127.0.0.1', userAgent: 'jest' },
      document,
      settings,
    );

    expect(result).toMatchObject({
      accessible: false,
      code: AccessCode.RATE_LIMITED,
      meta: { remainingAttempts: 0 },
    });
  });

  it('increments failed attempts when the password is incorrect', async () => {
    accessTokenService.checkRateLimit.mockResolvedValue({ allowed: true, remainingAttempts: 5 });
    shareSettingsService.verifyPassword.mockResolvedValue(false);
    accessTokenService.incrementAttempts.mockResolvedValue(2);

    const result = await checker.check(
      { documentId: 'doc-1', password: 'wrong', ip: '127.0.0.1', userAgent: 'jest' },
      document,
      settings,
    );

    expect(accessTokenService.incrementAttempts).toHaveBeenCalledWith('doc-1', '127.0.0.1');
    expect(result).toMatchObject({
      accessible: false,
      code: AccessCode.PASSWORD_INCORRECT,
      meta: { remainingAttempts: 3 },
    });
  });

  it('resets attempts and issues a token when the password is correct', async () => {
    const ctx: AccessContext = {
      documentId: 'doc-1',
      userId: 'user-1',
      password: 'secret123',
      ip: '127.0.0.1',
      userAgent: 'jest',
    };
    accessTokenService.checkRateLimit.mockResolvedValue({ allowed: true, remainingAttempts: 5 });
    shareSettingsService.verifyPassword.mockResolvedValue(true);
    accessTokenService.generateToken.mockResolvedValue('token-1');

    const result = await checker.check(ctx, document, settings);

    expect(accessTokenService.resetAttempts).toHaveBeenCalledWith('doc-1', '127.0.0.1');
    expect(accessTokenService.generateToken).toHaveBeenCalledWith({
      documentId: 'doc-1',
      userId: 'user-1',
      grantedVia: AccessGrantedVia.PASSWORD,
      ip: '127.0.0.1',
      userAgent: 'jest',
    });
    expect(result).toMatchObject({
      accessible: true,
      code: AccessCode.GRANTED,
      grantedVia: AccessGrantedVia.PASSWORD,
      _token: 'token-1',
    });
  });
});
