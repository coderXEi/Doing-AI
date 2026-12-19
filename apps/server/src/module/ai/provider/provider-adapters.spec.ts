import { BadRequestException } from '@nestjs/common';
import { ChatDeepSeek } from '@langchain/deepseek';
import { DeepSeekAdapter } from './adapters/deepseek.adapter';
import { OpenAICompatibleAdapter } from './adapters/openai-compatible.adapter';
import { ProviderAdapterRegistry } from './adapters/provider-adapter.registry';
import { decryptSecret, encryptSecret, isEncryptedSecret, maskSecret } from './utils/secret';

jest.mock('@langchain/deepseek', () => ({
  ChatDeepSeek: jest.fn().mockImplementation((options) => ({ options })),
}));

describe('provider adapters and secret handling', () => {
  const chatDeepSeekMock = ChatDeepSeek as unknown as jest.Mock;

  beforeEach(() => {
    chatDeepSeekMock.mockClear();
  });

  it('creates deepseek models with the database API key and optional base URL', () => {
    const adapter = new DeepSeekAdapter();
    const model = adapter.createChatModel({
      model: 'deepseek-chat',
      apiKey: 'sk-db-key',
      baseUrl: 'https://proxy.example.com',
      temperature: 0.2,
      maxTokens: 1024,
    });

    expect(model).toBeTruthy();
    expect(chatDeepSeekMock).toHaveBeenCalledWith({
      apiKey: 'sk-db-key',
      model: 'deepseek-chat',
      temperature: 0.2,
      maxTokens: 1024,
      configuration: { baseURL: 'https://proxy.example.com' },
    });
  });

  it('builds deepseek model-list URLs from explicit config or baseUrl', () => {
    const adapter = new DeepSeekAdapter();

    expect(adapter.getModelListUrl({ modelListUrl: 'https://custom/models' })).toBe(
      'https://custom/models',
    );
    expect(adapter.getModelListUrl({ baseUrl: 'https://api.deepseek.com/' })).toBe(
      'https://api.deepseek.com/models',
    );
    expect(adapter.getModelListUrl({})).toBe('https://api.deepseek.com/models');
  });

  it('requires baseUrl for the openai-compatible adapter and applies it', () => {
    const adapter = new OpenAICompatibleAdapter();

    expect(() => adapter.createChatModel({ model: 'gpt-4o-mini', apiKey: 'sk-test' })).toThrow(
      BadRequestException,
    );

    adapter.createChatModel({
      model: 'gpt-4o-mini',
      apiKey: 'sk-test',
      baseUrl: 'https://openai-compatible.example.com/v1',
    });

    expect(chatDeepSeekMock).toHaveBeenCalledWith({
      apiKey: 'sk-test',
      model: 'gpt-4o-mini',
      temperature: 0,
      configuration: { baseURL: 'https://openai-compatible.example.com/v1' },
    });
    expect(adapter.getModelListUrl({ baseUrl: 'https://openai-compatible.example.com/v1/' })).toBe(
      'https://openai-compatible.example.com/v1/models',
    );
  });

  it('resolves adapters by id, alias, and provider settings', () => {
    const deepseek = new DeepSeekAdapter();
    const openai = new OpenAICompatibleAdapter();
    const registry = new ProviderAdapterRegistry(deepseek, openai);

    expect(registry.resolve('deepseek')).toBe(deepseek);
    expect(registry.resolve('deepseek-chat')).toBe(deepseek);
    expect(registry.resolve('openai')).toBe(openai);
    expect(registry.resolveForProvider({ provider: 'deepseek' })).toBe(deepseek);
    expect(
      registry.resolveForProvider({
        provider: 'custom',
        settings: { adapter: 'deepseek' },
      }),
    ).toBe(deepseek);
    expect(
      registry.resolveForProvider({
        provider: 'custom',
        settings: { adapter: 'openai-compatible' },
      }),
    ).toBe(openai);
    expect(() =>
      registry.resolveForProvider({ provider: 'custom', settings: { adapter: 'unknown' } }),
    ).toThrow(BadRequestException);
    expect(registry.list()).toHaveLength(2);
  });

  it('encrypts secrets with randomized AES-GCM output and masks them', () => {
    const first = encryptSecret('sk-secret');
    const second = encryptSecret('sk-secret');

    expect(isEncryptedSecret(first)).toBe(true);
    expect(first).not.toBe('sk-secret');
    expect(first).not.toBe(second);
    expect(decryptSecret(first)).toBe('sk-secret');
    expect(decryptSecret(second)).toBe('sk-secret');
    expect(decryptSecret('legacy-plain-text')).toBe('legacy-plain-text');
    expect(decryptSecret('')).toBe('');
    expect(maskSecret(first)).toBe('********');
    expect(maskSecret('')).toBe('');
  });
});
