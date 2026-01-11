import { DefaultChatTransport } from 'ai';

export interface CustomChatTransportOptions {
  /** API 端点 */
  api?: string;
  /** 服务商 ID */
  providerId?: string;
  /** 模型 ID */
  model?: string;
  /** 系统提示词 */
  systemMessage?: string;
  /** 可选：temperature */
  temperature?: number;
  /** 可选：max_tokens */
  maxTokens?: number;
  /** 自定义 headers */
  headers?: Record<string, string>;
}

/**
 * 创建自定义 Chat Transport
 * 基于 DefaultChatTransport，支持 providerId、model、systemMessage 等参数
 */
export function createCustomChatTransport(options: CustomChatTransportOptions = {}) {
  const {
    api = '/api/ai/runner/sse',
    providerId,
    model,
    systemMessage,
    temperature,
    maxTokens,
    headers,
  } = options;

  return new DefaultChatTransport({
    api,
    headers,
    // 通过 body 传递自定义参数
    body: {
      providerId,
      model,
      systemMessage,
      temperature,
      maxTokens,
      prompt: '你好',
    },
  });
}
