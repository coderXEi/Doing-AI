import { BadRequestException, Injectable } from '@nestjs/common';
import { ChatDeepSeek } from '@langchain/deepseek';
import type {
  ProviderAdapter,
  ProviderChatModelOptions,
  ProviderModelListOptions,
} from './provider-adapter.types';

/**
 * Adapter for OpenAI-compatible chat completion APIs.
 *
 * ChatDeepSeek extends LangChain's OpenAI-compatible chat client and accepts a
 * custom baseURL, so it can be reused without introducing a second HTTP stack.
 */
@Injectable()
export class OpenAICompatibleAdapter implements ProviderAdapter {
  readonly id = 'openai-compatible';
  readonly aliases = ['openai', 'compatible'];

  createChatModel(options: ProviderChatModelOptions): any {
    if (!options.baseUrl) {
      throw new BadRequestException('Provider baseUrl is required for openai-compatible adapter');
    }

    return new ChatDeepSeek({
      apiKey: options.apiKey,
      model: options.model,
      temperature: options.temperature ?? 0,
      ...(options.maxTokens ? { maxTokens: options.maxTokens } : {}),
      configuration: { baseURL: options.baseUrl },
    });
  }

  getModelListUrl(options: ProviderModelListOptions): string | null {
    if (options.modelListUrl) return options.modelListUrl;
    if (!options.baseUrl) return null;
    return `${options.baseUrl.replace(/\/+$/, '')}/models`;
  }
}
