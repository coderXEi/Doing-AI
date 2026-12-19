export interface ProviderModelInfo {
  id: string;
  name?: string;
  displayName?: string;
  description?: string;
  organization?: string;
  contextWindowTokens?: number | null;
  pricing?: Record<string, any> | null;
  parameters?: Record<string, any> | null;
  abilities?: Record<string, any> | null;
  source?: string | null;
  releasedAt?: string | null;
  config?: Record<string, any> | null;
}

export interface ProviderChatModelOptions {
  model: string;
  apiKey: string;
  baseUrl?: string | null;
  temperature?: number;
  maxTokens?: number;
  headers?: Record<string, string>;
}

export interface ProviderModelListOptions {
  apiKey?: string;
  baseUrl?: string | null;
  modelListUrl?: string | null;
}

export interface ProviderAdapter {
  readonly id: string;
  readonly aliases?: string[];
  createChatModel: (options: ProviderChatModelOptions) => any;
  getModelListUrl?: (options: ProviderModelListOptions) => string | null;
  fetchModels?: (options: ProviderModelListOptions) => Promise<ProviderModelInfo[]>;
}
