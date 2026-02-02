import type { AxiosProgressEvent } from 'axios';
import { request } from '@/utils/request';

interface IRunnerChat {
  sessionId: string;
  content: string;
  model: string;
  temperature?: number;
  provider: string;
}

interface IRunnerChatOptions {
  onDownloadProgress?: (event: AxiosProgressEvent) => void;
  signal: AbortSignal;
}

export const fetchBuiltinChat = async (
  params: Chat.ai.chat.list.Request = {},
): Promise<Chat.ai.chat.getDefault.Response> => {
  return await request.get('/ai/chat/builtin/chat', { params });
};

export const fetchChatList = async (
  params: Chat.ai.chat.list.Request = {},
): Promise<Chat.ai.chat.list.Response> => {
  return await request.get('/ai/chat', { params });
};

export const fetchChatDetail = async (id: string): Promise<Chat.ai.chat.detail.Response> => {
  return await request.get(`/ai/chat/${id}`);
};

export const createChat = async (
  data: Chat.ai.chat.create.Request,
): Promise<Chat.ai.chat.create.Response> => {
  return await request.post('/ai/chat', data);
};

export const updateChat = async (
  id: string,
  data: Chat.ai.chat.update.Request,
): Promise<Chat.ai.chat.update.Response> => {
  return await request.put(`/ai/chat/${id}`, data);
};

export const removeChat = async (id: string): Promise<Chat.ai.chat.remove.Response> => {
  return await request.delete(`/ai/chat/${id}`);
};

export const runnerChat = async (data: IRunnerChat, options: IRunnerChatOptions) => {
  return request.post('/ai/runner/chat', data, {
    onDownloadProgress: options?.onDownloadProgress,
    signal: options?.signal,
    timeout: 0,
  });
};
