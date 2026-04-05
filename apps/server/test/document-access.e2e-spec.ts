import { ExecutionContext, INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { DocumentAccessController } from '../src/module/feature/document-access/controllers/document-access.controller';
import { AccessVerifyEngine } from '../src/module/feature/document-access/engine/access-verify.engine';
import { ShareSettingsService } from '../src/module/feature/document-access/services/share-settings.service';
import { AccessTokenService } from '../src/module/feature/document-access/services/access-token.service';
import { DocumentService } from '../src/module/feature/document/document.service';
import { JwtAuthGuard } from '../src/common/guards/auth.guard';
import { AccessCode, AccessGrantedVia } from '../src/module/feature/document-access/types';

describe('DocumentAccessController (e2e)', () => {
  let app: INestApplication;
  let accessVerifyEngine: { verify: jest.Mock };
  let shareSettingsService: {
    getByDocumentId: jest.Mock;
    setPassword: jest.Mock;
    removePassword: jest.Mock;
    updateShareScope: jest.Mock;
    togglePublicShare: jest.Mock;
  };
  let accessTokenService: {
    revokeAllTokens: jest.Mock;
  };
  let documentService: {
    findDocumentEntityById: jest.Mock;
  };

  beforeEach(async () => {
    accessVerifyEngine = {
      verify: jest.fn(),
    };
    shareSettingsService = {
      getByDocumentId: jest.fn(),
      setPassword: jest.fn(),
      removePassword: jest.fn(),
      updateShareScope: jest.fn(),
      togglePublicShare: jest.fn(),
    };
    accessTokenService = {
      revokeAllTokens: jest.fn(),
    };
    documentService = {
      findDocumentEntityById: jest.fn(),
    };

    const moduleBuilder = Test.createTestingModule({
      controllers: [DocumentAccessController],
      providers: [
        { provide: AccessVerifyEngine, useValue: accessVerifyEngine },
        { provide: ShareSettingsService, useValue: shareSettingsService },
        { provide: AccessTokenService, useValue: accessTokenService },
        { provide: DocumentService, useValue: documentService },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate(context: ExecutionContext) {
          const req = context.switchToHttp().getRequest();
          const userId = req.headers['x-user-id'] || 'owner-1';
          req.user = { id: userId, userId };
          return true;
        },
      });

    const moduleFixture: TestingModule = await moduleBuilder.compile();

    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
    await app.init();
  });

  afterEach(async () => {
    if (app) {
      await app.close();
    }
  });

  it('sets an access cookie after successful password verification', async () => {
    accessVerifyEngine.verify.mockResolvedValue({
      accessible: true,
      code: AccessCode.GRANTED,
      message: 'ok',
      grantedVia: AccessGrantedVia.PASSWORD,
      _token: 'token-1',
    });

    const res = await request(app.getHttpServer())
      .post('/documents/doc-1/access/verify-password')
      .send({ password: 'secret123' })
      .expect(201);

    expect(res.headers['set-cookie'][0]).toContain('doc_access_doc-1=token-1');
    expect(accessVerifyEngine.verify).toHaveBeenCalledWith(
      expect.objectContaining({
        documentId: 'doc-1',
        password: 'secret123',
      }),
    );
  });

  it('rejects non-owners when reading share settings', async () => {
    documentService.findDocumentEntityById.mockResolvedValue({ userId: 'owner-1' });

    await request(app.getHttpServer())
      .get('/documents/doc-1/share/settings')
      .set('x-user-id', 'user-2')
      .expect(403);
  });

  it('validates password length before calling the password update service', async () => {
    await request(app.getHttpServer())
      .put('/documents/doc-1/share/password')
      .send({ password: '123' })
      .expect(400);

    expect(shareSettingsService.setPassword).not.toHaveBeenCalled();
  });

  it('revokes tokens when public sharing is closed', async () => {
    documentService.findDocumentEntityById.mockResolvedValue({ userId: 'owner-1' });
    shareSettingsService.getByDocumentId.mockResolvedValue({
      isPublic: false,
      shareScope: 'space_all',
      passwordHash: null,
      passwordHint: null,
    });

    await request(app.getHttpServer())
      .put('/documents/doc-1/share/settings')
      .send({ isPublic: false })
      .expect(200);

    expect(shareSettingsService.togglePublicShare).toHaveBeenCalledWith('doc-1', false, 'owner-1');
    expect(accessTokenService.revokeAllTokens).toHaveBeenCalledWith('doc-1');
  });
});
