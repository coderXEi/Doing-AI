import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { PROVIDER_SOURCE } from './entities/provider.entity';
import { ProviderService } from './provider.service';
import { decryptSecret, encryptSecret, isEncryptedSecret } from './utils/secret';

function makeProvider(overrides: Record<string, any> = {}) {
  return {
    id: 'provider-1',
    provider: 'custom',
    userId: '1',
    name: 'Custom Provider',
    sort: 0,
    enabled: true,
    fetchOnClient: false,
    checkModel: null,
    logo: null,
    description: null,
    source: PROVIDER_SOURCE.CUSTOM,
    settings: { adapter: 'openai-compatible', baseUrl: 'https://api.example.com/v1' },
    config: null,
    delFlag: '0',
    status: '0',
    ...overrides,
  };
}

function makeModel(overrides: Record<string, any> = {}) {
  return {
    id: 'model-row-1',
    providerId: 'custom',
    modelId: 'custom-model',
    userId: '1',
    displayName: 'Custom Model',
    description: null,
    organization: 'custom',
    enabled: true,
    sort: 0,
    pricing: { inputPer1M: 1, outputPer1M: 2, currency: 'USD' },
    parameters: null,
    config: null,
    abilities: null,
    contextWindowTokens: 8192,
    source: null,
    releasedAt: null,
    ...overrides,
  };
}

describe('providerService (AI provider/model registry)', () => {
  let providerRepo: any;
  let modelRepo: any;
  let preferenceRepo: any;
  let httpService: { axiosRef: jest.Mock };
  let deepseekAdapter: any;
  let openaiAdapter: any;
  let adapterRegistry: any;
  let service: ProviderService;

  beforeEach(() => {
    providerRepo = {
      findOne: jest.fn(),
      find: jest.fn(),
      save: jest.fn(async (entity: any) => ({ id: 'provider-1', ...entity })),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
      createQueryBuilder: jest.fn(),
    };
    modelRepo = {
      create: jest.fn((input: any) => ({ id: 'model-row-1', ...input })),
      save: jest.fn(async (entity: any) => entity),
      findOne: jest.fn(),
      find: jest.fn(),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
      delete: jest.fn().mockResolvedValue({ affected: 1 }),
    };
    preferenceRepo = {
      findOne: jest.fn(),
      create: jest.fn((input: any) => ({ ...input })),
      save: jest.fn(async (entity: any) => entity),
      delete: jest.fn().mockResolvedValue({ affected: 1 }),
    };
    httpService = { axiosRef: jest.fn() };
    deepseekAdapter = {
      id: 'deepseek',
      createChatModel: jest.fn(() => ({ fake: 'deepseek-model' })),
      getModelListUrl: jest.fn(({ baseUrl }: any) => `${baseUrl}/models`),
    };
    openaiAdapter = {
      id: 'openai-compatible',
      createChatModel: jest.fn(() => ({ fake: 'openai-compatible-model' })),
      getModelListUrl: jest.fn(({ baseUrl }: any) =>
        baseUrl ? `${baseUrl.replace(/\/+$/, '')}/models` : null,
      ),
    };
    adapterRegistry = {
      assertSupported: jest.fn((adapterId: string) => {
        if (!['deepseek', 'openai-compatible', 'openai'].includes(adapterId)) {
          throw new BadRequestException(`Unsupported provider adapter: ${adapterId}`);
        }
        return adapterId === 'deepseek' ? deepseekAdapter : openaiAdapter;
      }),
      resolveForProvider: jest.fn((provider: any) =>
        provider.settings?.adapter === 'deepseek' || provider.provider === 'deepseek'
          ? deepseekAdapter
          : openaiAdapter,
      ),
    };
    service = new ProviderService(
      providerRepo,
      modelRepo,
      preferenceRepo,
      httpService as any,
      adapterRegistry,
    );
  });

  it('encrypts API keys on create and returns a masked provider', async () => {
    providerRepo.findOne.mockResolvedValue(null);

    const result = await service.createProvider({
      name: 'My Provider!',
      provider: 'My Provider!',
      adapter: 'openai-compatible',
      baseUrl: 'https://api.example.com/v1',
      apiKey: 'sk-test-secret',
    } as any);

    const saved = providerRepo.save.mock.calls[0][0];
    expect(saved).toMatchObject({
      provider: 'my-provider',
      userId: '1',
      settings: {
        adapter: 'openai-compatible',
        baseUrl: 'https://api.example.com/v1',
      },
    });
    expect(isEncryptedSecret(saved.settings.apiKey)).toBe(true);
    expect(saved.settings.apiKey).not.toBe('sk-test-secret');
    expect(decryptSecret(saved.settings.apiKey)).toBe('sk-test-secret');
    expect(result.data).toMatchObject({
      provider: 'my-provider',
      adapter: 'openai-compatible',
      baseUrl: 'https://api.example.com/v1',
      hasApiKey: true,
    });
    expect(result.data.settings.apiKey).toBeUndefined();
  });

  it('defaults the deepseek provider to the deepseek adapter and base URL', async () => {
    providerRepo.findOne.mockResolvedValue(null);

    await service.createProvider({ name: 'DeepSeek', provider: 'deepseek' } as any);

    const saved = providerRepo.save.mock.calls[0][0];
    expect(saved.settings).toMatchObject({
      adapter: 'deepseek',
      baseUrl: 'https://api.deepseek.com',
    });
    expect(adapterRegistry.assertSupported).not.toHaveBeenCalled();
  });

  it('rejects duplicate active providers', async () => {
    providerRepo.findOne.mockResolvedValue(makeProvider());

    await expect(
      service.createProvider({ name: 'Custom Provider', provider: 'custom' } as any),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(providerRepo.save).not.toHaveBeenCalled();
  });

  it('revives a soft-deleted provider', async () => {
    const deleted = makeProvider({ delFlag: '1' });
    const revived = makeProvider({ delFlag: '0', name: 'Revived' });
    providerRepo.findOne.mockResolvedValueOnce(deleted).mockResolvedValueOnce(revived);

    const result = await service.createProvider({
      name: 'Revived',
      provider: 'custom',
    } as any);

    expect(providerRepo.update).toHaveBeenCalledWith(
      { id: 'provider-1' },
      expect.objectContaining({ delFlag: '0', status: '0', provider: 'custom' }),
    );
    expect(result.data).toMatchObject({ id: 'provider-1', name: 'Revived' });
  });

  it('updates settings, preserves the key when omitted, and clears it on request', async () => {
    let current: any = makeProvider({
      settings: {
        adapter: 'openai-compatible',
        baseUrl: 'https://api.example.com/v1',
        apiKey: encryptSecret('sk-existing'),
      },
    });
    providerRepo.findOne.mockImplementation(async () => current);
    providerRepo.update.mockImplementation(async (_where: any, patch: any) => {
      current = { ...current, ...patch };
    });

    await service.updateProvider('custom', {
      name: 'Updated',
      baseUrl: 'https://new.example.com/v1',
      apiKey: '',
    } as any);
    expect(current.name).toBe('Updated');
    expect(current.settings.baseUrl).toBe('https://new.example.com/v1');
    expect(decryptSecret(current.settings.apiKey)).toBe('sk-existing');

    await service.updateProvider('custom', { clearApiKey: true } as any);
    expect(current.settings.apiKey).toBeUndefined();
  });

  it('allows builtin providers to be updated and toggled but not deleted', async () => {
    let current = makeProvider({
      provider: 'deepseek',
      source: PROVIDER_SOURCE.BUILTIN,
      settings: { adapter: 'deepseek', baseUrl: 'https://api.deepseek.com' },
    });
    providerRepo.findOne.mockImplementation(async () => current);
    providerRepo.update.mockImplementation(async (_where: any, patch: any) => {
      current = { ...current, ...patch };
    });

    const updated = await service.updateProvider('deepseek', { name: 'DeepSeek API' } as any);
    expect(updated.data.name).toBe('DeepSeek API');

    const toggled = await service.toggleProvider('deepseek', false);
    expect(toggled.data.enabled).toBe(false);

    await expect(service.deleteProvider('deepseek')).rejects.toBeInstanceOf(BadRequestException);
  });

  it('returns available enabled providers/models and validates the saved selection', async () => {
    providerRepo.find.mockResolvedValue([
      makeProvider({
        provider: 'deepseek',
        name: 'DeepSeek',
        sort: 10,
        settings: { adapter: 'deepseek', baseUrl: 'https://api.deepseek.com' },
      }),
      makeProvider({ provider: 'empty', name: 'Empty Provider' }),
    ]);
    modelRepo.find.mockResolvedValue([
      makeModel({
        providerId: 'deepseek',
        modelId: 'deepseek-chat',
        userId: '1',
        displayName: 'Shared Name',
      }),
      makeModel({
        providerId: 'deepseek',
        modelId: 'deepseek-chat',
        userId: 'user-1',
        displayName: 'User Name',
      }),
      makeModel({
        providerId: 'empty',
        modelId: 'empty-model',
        userId: '1',
        enabled: false,
      }),
    ]);
    preferenceRepo.findOne.mockResolvedValue({
      userId: 'user-1',
      providerId: 'deepseek',
      modelId: 'deepseek-chat',
      temperature: 0.4,
    });

    const result = await service.findAvailableModels('user-1');

    expect(result.data.providers).toHaveLength(1);
    expect(result.data.providers[0]).toMatchObject({
      provider: 'deepseek',
      name: 'DeepSeek',
      adapter: 'deepseek',
    });
    expect(result.data.providers[0].models).toHaveLength(1);
    expect(result.data.providers[0].models[0]).toMatchObject({
      modelId: 'deepseek-chat',
      displayName: 'User Name',
    });
    expect(result.data.selected).toEqual({
      provider: 'deepseek',
      model: 'deepseek-chat',
      temperature: 0.4,
    });
  });

  it('persists a user model preference only for an available model', async () => {
    providerRepo.findOne.mockResolvedValue(makeProvider({ provider: 'deepseek' }));
    modelRepo.findOne.mockResolvedValue(
      makeModel({ providerId: 'deepseek', modelId: 'deepseek-chat' }),
    );

    const result = await service.setPreference('user-1', {
      provider: 'deepseek',
      model: 'deepseek-chat',
      temperature: 0.2,
    });

    expect(preferenceRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user-1',
        providerId: 'deepseek',
        modelId: 'deepseek-chat',
        temperature: 0.2,
      }),
    );
    expect(result.data).toEqual({
      provider: 'deepseek',
      model: 'deepseek-chat',
      temperature: 0.2,
    });

    modelRepo.findOne.mockResolvedValue(null);
    await expect(
      service.setPreference('user-1', { provider: 'deepseek', model: 'missing' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('resolves a chat model using the DB provider, decrypted API key, and adapter', async () => {
    const provider = makeProvider({
      provider: 'custom',
      settings: {
        adapter: 'openai-compatible',
        baseUrl: 'https://api.example.com/v1',
        apiKey: encryptSecret('sk-db-key'),
      },
    });
    const model = makeModel({
      providerId: 'custom',
      modelId: 'custom-chat',
      pricing: { inputPer1M: 1, outputPer1M: 2 },
    });
    providerRepo.findOne.mockResolvedValue(provider);
    modelRepo.findOne.mockResolvedValue(model);

    const resolved = await service.resolveChatModel({
      userId: 'user-1',
      provider: 'custom',
      model: 'custom-chat',
      temperature: 0.7,
      maxTokens: 512,
    });

    expect(openaiAdapter.createChatModel).toHaveBeenCalledWith({
      model: 'custom-chat',
      apiKey: 'sk-db-key',
      baseUrl: 'https://api.example.com/v1',
      temperature: 0.7,
      maxTokens: 512,
    });
    expect(resolved).toMatchObject({
      provider: 'custom',
      model: 'custom-chat',
      adapterId: 'openai-compatible',
      llm: { fake: 'openai-compatible-model' },
      modelEntity: model,
    });
  });

  it('falls back to the user preference and first available model when selection is omitted', async () => {
    const provider = makeProvider({
      provider: 'deepseek',
      settings: {
        adapter: 'deepseek',
        baseUrl: 'https://api.deepseek.com',
        apiKey: encryptSecret('sk-db-key'),
      },
    });
    const model = makeModel({ providerId: 'deepseek', modelId: 'deepseek-chat' });
    providerRepo.findOne.mockResolvedValue(provider);
    modelRepo.findOne.mockResolvedValue(model);
    preferenceRepo.findOne.mockResolvedValue({
      userId: 'user-1',
      providerId: 'deepseek',
      modelId: 'deepseek-chat',
      temperature: 0.3,
    });

    const resolved = await service.resolveChatModel({ userId: 'user-1' });

    expect(resolved).toMatchObject({
      provider: 'deepseek',
      model: 'deepseek-chat',
      adapterId: 'deepseek',
      selection: { provider: 'deepseek', model: 'deepseek-chat', temperature: 0.3 },
    });
    expect(deepseekAdapter.createChatModel).toHaveBeenCalledWith(
      expect.objectContaining({ model: 'deepseek-chat', temperature: 0.3 }),
    );

    preferenceRepo.findOne.mockResolvedValue(null);
    providerRepo.find.mockResolvedValue([provider]);
    modelRepo.find.mockResolvedValue([model]);
    await service.resolveChatModel({ userId: 'user-1' });
    expect(deepseekAdapter.createChatModel).toHaveBeenLastCalledWith(
      expect.objectContaining({ model: 'deepseek-chat' }),
    );
  });

  it('rejects a chat model when the provider has no API key configured', async () => {
    providerRepo.findOne.mockResolvedValue(
      makeProvider({
        provider: 'custom',
        settings: { adapter: 'openai-compatible', baseUrl: 'https://api.example.com/v1' },
      }),
    );
    modelRepo.findOne.mockResolvedValue(makeModel({ providerId: 'custom' }));

    await expect(
      service.resolveChatModel({ userId: 'user-1', provider: 'custom', model: 'custom-model' }),
    ).rejects.toThrow('API key is not configured');
  });

  it('syncs models using the adapter URL and the API key read from the database', async () => {
    const provider = makeProvider({
      provider: 'deepseek',
      settings: {
        adapter: 'deepseek',
        baseUrl: 'https://api.deepseek.com',
        apiKey: encryptSecret('sk-sync-key'),
      },
    });
    providerRepo.findOne.mockResolvedValue(provider);
    httpService.axiosRef.mockResolvedValue({
      data: [
        { id: 'deepseek-chat', name: 'DeepSeek Chat', context_window_tokens: 64000 },
        { id: 'deepseek-chat' },
        { id: 'deepseek-reasoner', displayName: 'Reasoner' },
        { name: '' },
      ],
    });
    modelRepo.find.mockResolvedValue([{ modelId: 'deepseek-chat' }]);

    const result = await service.syncModels('deepseek', 'user-1');

    expect(httpService.axiosRef).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'get',
        url: 'https://api.deepseek.com/models',
        headers: expect.objectContaining({ Authorization: 'Bearer sk-sync-key' }),
      }),
    );
    expect(modelRepo.save).toHaveBeenCalledTimes(1);
    const saved = modelRepo.save.mock.calls[0][0];
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({
      providerId: 'deepseek',
      userId: 'user-1',
      modelId: 'deepseek-reasoner',
      displayName: 'Reasoner',
      enabled: true,
    });
    expect(result.data).toEqual({ imported: 1, total: 2 });
  });

  it('is idempotent when models already exist and reports missing providers', async () => {
    providerRepo.findOne.mockResolvedValue(
      makeProvider({ provider: 'deepseek', settings: { adapter: 'deepseek' } }),
    );
    httpService.axiosRef.mockResolvedValue({
      data: [{ id: 'deepseek-chat' }, { id: 'deepseek-reasoner' }],
    });
    modelRepo.find.mockResolvedValue([
      { modelId: 'deepseek-chat' },
      { modelId: 'deepseek-reasoner' },
    ]);

    const result = await service.syncModels('deepseek');
    expect(modelRepo.save).not.toHaveBeenCalled();
    expect(result.data).toEqual({ imported: 0, total: 2 });

    providerRepo.findOne.mockResolvedValue(null);
    await expect(service.syncModels('missing')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('bootstraps the builtin DeepSeek provider and default models idempotently', async () => {
    providerRepo.findOne.mockResolvedValueOnce(null).mockResolvedValueOnce(null);
    modelRepo.findOne.mockResolvedValueOnce(null).mockResolvedValueOnce(null);

    const first = await service.bootstrapBuiltinProviders();

    expect(providerRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({
        provider: 'deepseek',
        source: PROVIDER_SOURCE.BUILTIN,
        settings: expect.objectContaining({
          adapter: 'deepseek',
          baseUrl: 'https://api.deepseek.com',
        }),
      }),
    );
    expect(modelRepo.save).toHaveBeenCalledTimes(2);
    expect(first.data).toEqual({ createdProviders: 1, createdModels: 2 });

    providerRepo.findOne.mockReset().mockResolvedValue(makeProvider({ provider: 'deepseek' }));
    modelRepo.findOne.mockReset().mockResolvedValue(makeModel({ providerId: 'deepseek' }));
    const second = await service.bootstrapBuiltinProviders();
    expect(second.data).toEqual({ createdProviders: 0, createdModels: 0 });
  });

  it('supports manual model CRUD', async () => {
    providerRepo.findOne.mockResolvedValue(makeProvider());
    modelRepo.findOne.mockResolvedValue(null);

    const created = await service.upsertModel('custom', {
      modelId: 'custom-chat',
      displayName: 'Custom Chat',
      pricing: { inputPer1M: 1, outputPer1M: 2 },
    });
    expect(created.data).toMatchObject({
      providerId: 'custom',
      modelId: 'custom-chat',
      displayName: 'Custom Chat',
    });

    modelRepo.find.mockResolvedValue([created.data]);
    const list = await service.listModels('custom');
    expect(modelRepo.find).toHaveBeenCalledWith({
      where: { providerId: 'custom' },
      order: { sort: 'DESC', modelId: 'ASC' },
    });
    expect(list.data).toBeTruthy();

    await service.deleteModel('custom', 'custom-chat');
    expect(modelRepo.delete).toHaveBeenCalledWith({
      providerId: 'custom',
      modelId: 'custom-chat',
    });
  });
});
