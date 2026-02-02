import { request } from '@/utils/request';

export const fetchSessions = async (
  params: Chat.ai.session.list.Request = {},
): Promise<Chat.ai.session.list.Response> => {
  return await request.get('/ai/session', { params });
};

export const fetchSessionDetail = async (id: string): Promise<Chat.ai.session.detail.Response> => {
  return await request.get(`/ai/session/${id}`);
};

export const createSession = async (
  data: Chat.ai.session.create.Request,
): Promise<Chat.ai.session.create.Response> => {
  return await request.post('/ai/session', data);
};

export const updateSession = async (
  id: string,
  data: Chat.ai.session.update.Request,
): Promise<Chat.ai.session.update.Response> => {
  return await request.put(`/ai/session/${id}`, data);
};

export const removeSession = async (id: string): Promise<Chat.ai.session.remove.Response> => {
  return await request.delete(`/ai/session/${id}`);
};
