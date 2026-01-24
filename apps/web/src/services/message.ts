import { request } from '@/utils/request';

export const fetchMessages = async (
  params: Chat.ai.message.list.Request = {},
): Promise<Chat.ai.message.list.Response> => {
  return await request.get('/ai/message', { params });
};

export const createMessage = async (
  data: Chat.ai.message.create.Request,
): Promise<Chat.ai.message.create.Response> => {
  return await request.post('/ai/message', data);
};

export const removeMessage = async (id: string): Promise<Chat.ai.message.remove.Response> => {
  return await request.delete(`/ai/message/${id}`);
};

export const toggleMessageFavorite = async (
  id: string,
  favorite: boolean,
): Promise<Chat.ai.message.toggleFavorite.Response> => {
  return await request.put(`/ai/message/${id}/favorite`, {
    favorite,
  });
};
