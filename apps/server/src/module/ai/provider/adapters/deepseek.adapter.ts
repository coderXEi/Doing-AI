import { Injectable } from '@nestjs/common';
import { ChatDeepSeek } from '@langchain/deepseek';
import type {
  ProviderAdapter,
  ProviderChatModelOptions,
  ProviderModelListOptions,
} from './provider-adapter.types';

@Injectable()
export class DeepSeekAdapter implements ProviderAdapter {
  readonly id = 'deepseek';
  readonly aliases = ['deepseek-chat'];

  createChatModel(options: ProviderChatModelOptions): any {
    return new ChatDeepSeek({
      apiKey: options.apiKey,
      model: options.model,
      temperature: options.temperature ?? 0,
      ...(options.maxTokens ? { maxTokens: options.maxTokens } : {}),
      ...(options.baseUrl ? { configuration: { baseURL: options.baseUrl } } : {}),
    });
  }

  getModelListUrl(options: ProviderModelListOptions): string | null {
    if (options.modelListUrl) return options.modelListUrl;
    const baseUrl = (options.baseUrl || 'https://api.deepseek.com').replace(/\/+$/, '');
    return `${baseUrl}/models`;
  }
}
