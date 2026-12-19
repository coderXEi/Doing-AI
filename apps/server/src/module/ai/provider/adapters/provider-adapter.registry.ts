import { BadRequestException, Injectable } from '@nestjs/common';
import { DeepSeekAdapter } from './deepseek.adapter';
import { OpenAICompatibleAdapter } from './openai-compatible.adapter';
import type { ProviderAdapter } from './provider-adapter.types';

export interface ProviderAdapterSelection {
  provider: string;
  settings?: Record<string, any> | null;
}

@Injectable()
export class ProviderAdapterRegistry {
  private readonly adapters = new Map<string, ProviderAdapter>();

  constructor(
    private readonly deepSeekAdapter: DeepSeekAdapter,
    private readonly openAICompatibleAdapter: OpenAICompatibleAdapter,
  ) {
    this.register(this.deepSeekAdapter);
    this.register(this.openAICompatibleAdapter);
  }

  register(adapter: ProviderAdapter) {
    this.adapters.set(adapter.id, adapter);
    for (const alias of adapter.aliases || []) {
      this.adapters.set(alias, adapter);
    }
  }

  resolve(adapterId: string): ProviderAdapter | null {
    if (!adapterId) return null;
    return this.adapters.get(adapterId.trim().toLowerCase()) || null;
  }

  resolveForProvider(provider: ProviderAdapterSelection): ProviderAdapter {
    const configuredAdapter = provider.settings?.adapter;
    const adapterId =
      typeof configuredAdapter === 'string' && configuredAdapter.trim()
        ? configuredAdapter.trim().toLowerCase()
        : provider.provider === 'deepseek'
          ? 'deepseek'
          : 'openai-compatible';

    const adapter = this.resolve(adapterId);
    if (!adapter) {
      throw new BadRequestException(`Unsupported provider adapter: ${adapterId}`);
    }
    return adapter;
  }

  assertSupported(adapterId: string): ProviderAdapter {
    const adapter = this.resolve(adapterId);
    if (!adapter) {
      throw new BadRequestException(`Unsupported provider adapter: ${adapterId}`);
    }
    return adapter;
  }

  list(): ProviderAdapter[] {
    return Array.from(new Set(this.adapters.values()));
  }
}
