import { request } from '@/utils/request';

export interface AvailableModel {
  modelId: string;
  displayName: string | null;
  description?: string | null;
  organization?: string | null;
  contextWindowTokens?: number | null;
  pricing?: Record<string, any> | null;
  abilities?: Record<string, any> | null;
  enabled?: boolean;
  sort?: number;
}

export interface AvailableProvider {
  provider: string;
  name: string;
  adapter: string;
  logo?: string | null;
  description?: string | null;
  hasApiKey?: boolean;
  models: AvailableModel[];
}

export interface ModelSelection {
  provider: string;
  model: string;
  temperature?: number | null;
}

export interface AvailableModelsData {
  providers: AvailableProvider[];
  selected: ModelSelection | null;
}

export interface UsageSummary {
  calls: number;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  cost: number;
}

export interface UsageLog {
  id: string;
  userId: string;
  provider: string;
  model: string;
  sessionId: string | null;
  chatId: string | null;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  cost: number;
  currency: string;
  status: string;
  latencyMs: number | null;
  errorMessage: string | null;
  createdAt: string;
}

export interface UsageData {
  items: UsageLog[];
  total: number;
  page: number;
  pageSize: number;
  summary: UsageSummary;
}

type ApiResult<T> = {
  code: number;
  msg?: string;
  data?: T;
};

export const fetchAvailableModels = async (): Promise<ApiResult<AvailableModelsData>> => {
  return await request.get('/ai/provider/available');
};

export const fetchModelPreference = async (): Promise<ApiResult<ModelSelection | null>> => {
  return await request.get('/ai/provider/preference');
};

export const updateModelPreference = async (data: {
  provider: string;
  model: string;
  temperature?: number;
}): Promise<ApiResult<ModelSelection>> => {
  return await request.put('/ai/provider/preference', data);
};

export const fetchUsage = async (
  params: Record<string, any> = {},
): Promise<ApiResult<UsageData>> => {
  return await request.get('/ai/usage', { params });
};
