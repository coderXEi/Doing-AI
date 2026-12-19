import { INestApplication, ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { CacheEnum } from '../src/common/enum';
import { HttpExceptionsFilter } from '../src/common/filters/http-exceptions-filter';
import { AxiosService } from '../src/module/common/axios/axios.service';
import { RedisService } from '../src/module/common/redis/redis.service';
import { ProviderEntity } from '../src/module/ai/provider/entities/provider.entity';
import { ProviderModelEntity } from '../src/module/ai/provider/entities/provider-model.entity';
import { UserModelPreferenceEntity } from '../src/module/ai/provider/entities/user-model-preference.entity';
import { decryptSecret, isEncryptedSecret } from '../src/module/ai/provider/utils/secret';
import { SysRoleEntity } from '../src/module/system/role/entities/role.entity';
import { UserEntity } from '../src/module/system/user/entities/sys-user.entity';
import { SysUserWithRoleEntity } from '../src/module/system/user/entities/user-width-role.entity';
import { UsageService } from '../src/module/ai/usage/usage.service';
import { AiUsageLogEntity } from '../src/module/ai/usage/entities/usage-log.entity';

describe('AI provider configuration and user model selection (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let redisService: RedisService;

  let createdUserName = '';
  let createdProvider = '';
  let createdModelId = '';
  let createdRoleId: number | null = null;
  let createdUserId = '';
  let issuedToken = '';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(AxiosService)
      .useValue({ getIpAddress: jest.fn().mockResolvedValue('未知') })
      .compile();

    app = moduleFixture.createNestApplication<NestExpressApplication>({ bodyParser: false });
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
    app.useGlobalFilters(new HttpExceptionsFilter());
    await app.init();

    dataSource = app.get(DataSource);
    redisService = app.get(RedisService);
  });

  afterAll(async () => {
    try {
      if (issuedToken) {
        try {
          const payload = JSON.parse(
            Buffer.from(issuedToken.split('.')[1], 'base64url').toString('utf8'),
          );
          if (payload.uuid) {
            await redisService.del(`${CacheEnum.LOGIN_TOKEN_KEY}${payload.uuid}`);
          }
        } catch {
          // Ignore token cleanup failures.
        }
      }

      if (dataSource?.isInitialized) {
        if (createdProvider) {
          await dataSource
            .getRepository(UserModelPreferenceEntity)
            .delete({ providerId: createdProvider } as any);
          await dataSource
            .getRepository(ProviderModelEntity)
            .delete({ providerId: createdProvider } as any);
          await dataSource.getRepository(ProviderEntity).delete({ provider: createdProvider });
        }
        if (createdUserId && createdRoleId) {
          await dataSource
            .getRepository(SysUserWithRoleEntity)
            .delete({ userId: createdUserId, roleId: createdRoleId } as any);
        }
        if (createdRoleId) {
          await dataSource.getRepository(SysRoleEntity).delete({ roleId: createdRoleId });
        }
        if (createdUserId) {
          await dataSource.getRepository(AiUsageLogEntity).delete({ userId: createdUserId });
        }
        if (createdUserName) {
          await dataSource.getRepository(UserEntity).delete({ userName: createdUserName });
        }
      }
    } finally {
      await app?.close();
    }
  });

  it('configures a provider with an encrypted key, lists models, and saves a user preference', async () => {
    const suffix = `${Date.now().toString(36).slice(-4)}${Math.floor(Math.random() * 36).toString(36)}`;
    createdUserName = `e2e${suffix}`;
    const password = 'E2ePass123';

    await request(app.getHttpServer())
      .post('/api/register')
      .send({ userName: createdUserName, password, captchaDisabled: true })
      .expect(200)
      .expect((res) => expect(res.body).toMatchObject({ code: 200 }));

    const userRepo = dataSource.getRepository(UserEntity);
    const user = await userRepo.findOne({ where: { userName: createdUserName } });
    expect(user).toBeTruthy();
    createdUserId = user!.id;

    // Give the E2E user the admin role so ProviderController accepts config mutations.
    const roleRepo = dataSource.getRepository(SysRoleEntity);
    const role = await roleRepo.save(
      roleRepo.create({
        roleName: `E2E Admin ${suffix}`,
        roleSort: 999,
        roleKey: 'admin',
        dataScope: '1',
        menuCheckStrictly: false,
        deptCheckStrictly: false,
      }),
    );
    createdRoleId = role.roleId;
    await dataSource
      .getRepository(SysUserWithRoleEntity)
      .save({ userId: createdUserId, roleId: createdRoleId });

    const loginRes = await request(app.getHttpServer())
      .post('/api/login')
      .send({ userName: createdUserName, password, captchaDisabled: true })
      .expect(200);
    expect(loginRes.body).toMatchObject({ code: 200 });
    issuedToken = loginRes.body.data.token;
    expect(typeof issuedToken).toBe('string');

    createdProvider = `e2e-provider-${suffix}`;
    createdModelId = `e2e-model-${suffix}`;

    const createProviderRes = await request(app.getHttpServer())
      .post('/api/ai/provider')
      .set('Authorization', `Bearer ${issuedToken}`)
      .send({
        provider: createdProvider,
        name: 'E2E Provider',
        adapter: 'openai-compatible',
        baseUrl: 'https://api.example.com/v1',
        apiKey: 'sk-e2e-secret',
        enabled: true,
      })
      .expect(201);
    expect(createProviderRes.body).toMatchObject({
      code: 200,
      data: {
        provider: createdProvider,
        adapter: 'openai-compatible',
        hasApiKey: true,
      },
    });
    expect(createProviderRes.body.data.settings?.apiKey).toBeUndefined();

    const storedProvider = await dataSource
      .getRepository(ProviderEntity)
      .findOne({ where: { provider: createdProvider } });
    expect(storedProvider).toBeTruthy();
    expect(isEncryptedSecret(storedProvider!.settings?.apiKey)).toBe(true);
    expect(storedProvider!.settings?.apiKey).not.toBe('sk-e2e-secret');
    expect(decryptSecret(storedProvider!.settings?.apiKey)).toBe('sk-e2e-secret');

    const createModelRes = await request(app.getHttpServer())
      .post(`/api/ai/provider/${createdProvider}/models`)
      .set('Authorization', `Bearer ${issuedToken}`)
      .send({
        modelId: createdModelId,
        displayName: 'E2E Model',
        contextWindowTokens: 8192,
        pricing: { inputPer1M: 1, outputPer1M: 2, currency: 'USD' },
        enabled: true,
      })
      .expect(201);
    expect(createModelRes.body).toMatchObject({
      code: 200,
      data: { providerId: createdProvider, modelId: createdModelId, displayName: 'E2E Model' },
    });

    const availableRes = await request(app.getHttpServer())
      .get('/api/ai/provider/available')
      .set('Authorization', `Bearer ${issuedToken}`)
      .expect(200);
    expect(availableRes.body).toMatchObject({ code: 200 });
    const availableProvider = availableRes.body.data.providers.find(
      (item: any) => item.provider === createdProvider,
    );
    expect(availableProvider).toMatchObject({
      provider: createdProvider,
      name: 'E2E Provider',
      adapter: 'openai-compatible',
      hasApiKey: true,
    });
    expect(availableProvider.models).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          modelId: createdModelId,
          displayName: 'E2E Model',
        }),
      ]),
    );
    expect(availableRes.body.data.selected).toBeNull();

    const preferenceRes = await request(app.getHttpServer())
      .put('/api/ai/provider/preference')
      .set('Authorization', `Bearer ${issuedToken}`)
      .send({ provider: createdProvider, model: createdModelId, temperature: 0.3 })
      .expect(200);
    expect(preferenceRes.body).toMatchObject({
      code: 200,
      data: {
        provider: createdProvider,
        model: createdModelId,
        temperature: 0.3,
      },
    });

    const availableAfterRes = await request(app.getHttpServer())
      .get('/api/ai/provider/available')
      .set('Authorization', `Bearer ${issuedToken}`)
      .expect(200);
    expect(availableAfterRes.body.data.selected).toEqual({
      provider: createdProvider,
      model: createdModelId,
      temperature: 0.3,
    });

    // Record a call through UsageService and verify the admin usage endpoint/summary.
    const usageService = app.get(UsageService);
    await usageService.recordUsage({
      userId: createdUserId,
      provider: createdProvider,
      model: createdModelId,
      promptTokens: 1000,
      completionTokens: 500,
      pricing: { inputPer1M: 1, outputPer1M: 2, currency: 'USD' },
      latencyMs: 123,
      status: 'success',
    });

    const usageRes = await request(app.getHttpServer())
      .get('/api/ai/usage')
      .set('Authorization', `Bearer ${issuedToken}`)
      .query({ all: 'true', page: 1, pageSize: 10 })
      .expect(200);
    expect(usageRes.body).toMatchObject({ code: 200 });
    expect(usageRes.body.data.summary).toMatchObject({
      calls: 1,
      promptTokens: 1000,
      completionTokens: 500,
      totalTokens: 1500,
      cost: 0.002,
    });
    expect(usageRes.body.data.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          userId: createdUserId,
          provider: createdProvider,
          model: createdModelId,
          promptTokens: 1000,
          completionTokens: 500,
          totalTokens: 1500,
          cost: 0.002,
          currency: 'USD',
          status: 'success',
        }),
      ]),
    );
  });
});
