import { request } from '@/utils/request';

export interface ChatGroup {
  id: string;
  userId: string;
  title: string | null;
  description: string | null;
  config: {
    systemPrompt?: string;
    avatar?: string;
    isDefault?: boolean;
    scene?: 'casual' | 'productive';
    responseSpeed?: 'slow' | 'medium' | 'fast';
    [key: string]: any;
  } | null;
  clientId: string | null;
  pinned: boolean;
  createTime: string;
  updatedAt: string;
  // Helper getter for isDefault
  get isDefault(): boolean;
}

// Helper to check if a chat group is default
export function isChatGroupDefault(group: ChatGroup): boolean {
  return group?.config?.isDefault === true;
}

export interface Session {
  id: string;
  slug: string;
  title: string | null;
  description: string | null;
  avatar: string | null;
  backgroundColor: string | null;
  type: 'agent' | 'group';
  userId: string;
  chatGroupId: string | null;
  groupId: string | null;
  clientId: string | null;
  pinned: boolean;
  createTime: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  role: any;
  content: string | null;
  model: string | null;
  provider: string | null;
  favorite: boolean;
  userId: string;
  sessionId: string | null;
  topicId: string | null;
  threadId: string | null;
  groupId: string | null;
  createTime: string;
  updatedAt: string;
}

// Chat group APIs
export const chatAPI = {
  // Get default chat group
  async getDefaultChat() {
    return request.get<ChatGroup>('/ai/chat/default/chat');
  },

  // Initialize default chat group
  async initializeDefaultChat() {
    return request.post<ChatGroup>('/ai/chat/default/init', {});
  },

  // List all chat groups
  async listChatGroups(page = 1, pageSize = 20) {
    return request.get<any>('/ai/chat', {
      params: { page, pageSize },
    });
  },

  // Get a single chat group
  async getChatGroup(id: string) {
    return request.get<ChatGroup>(`/ai/chat/${id}`);
  },

  // Create chat group
  async createChatGroup(
    title: string,
    description?: string,
    systemPrompt?: string,
    avatar?: string,
  ) {
    return request.post<ChatGroup>('/ai/chat', {
      title,
      description,
      config: systemPrompt || avatar ? { systemPrompt, avatar } : undefined,
    });
  },

  // Update chat group
  async updateChatGroup(
    id: string,
    title?: string,
    description?: string,
    systemPrompt?: string,
    avatar?: string,
  ) {
    return request.put<ChatGroup>(`/ai/chat/${id}`, {
      title,
      description,
      config: systemPrompt || avatar ? { systemPrompt, avatar } : undefined,
    });
  },

  // Delete chat group
  async deleteChatGroup(id: string) {
    return request.delete<{ success: boolean }>(`/ai/chat/${id}`);
  },
};

// Session APIs
export const sessionAPI = {
  // List sessions by chat group (groupId is the field name in DTO)
  async listSessionsByChatGroup(groupId: string, page = 1, pageSize = 20) {
    return request.get<any>('/ai/session', {
      params: { groupId, page, pageSize },
    });
  },

  // Get a single session
  async getSession(id: string) {
    return request.get<Session>(`/ai/session/${id}`);
  },

  // Create session for a chat group (groupId is the field name in DTO)
  async createSession(groupId: string, title?: string, description?: string) {
    return request.post<Session>('/ai/session', {
      groupId,
      title,
      description,
    });
  },

  // Update session
  async updateSession(id: string, title?: string, description?: string, pinned?: boolean) {
    return request.put<Session>(`/ai/session/${id}`, {
      title,
      description,
      pinned,
    });
  },

  // Delete session
  async deleteSession(id: string) {
    return request.delete<{ success: boolean }>(`/ai/session/${id}`);
  },
};

// Message APIs
export const messageAPI = {
  // List messages by session
  async listMessagesBySession(sessionId: string, page = 1, pageSize = 50) {
    return request.get<any>('/ai/message', {
      params: { sessionId, page, pageSize },
    });
  },

  // Create message
  async createMessage(
    sessionId: string,
    role: string,
    content: string,
    model?: string,
    provider?: string,
  ) {
    return request.post<Message>('/ai/message', {
      sessionId,
      role,
      content,
      model,
      provider,
    });
  },

  // Delete message
  async deleteMessage(id: string) {
    return request.delete<{ success: boolean }>(`/ai/message/${id}`);
  },

  // Toggle message favorite
  async toggleMessageFavorite(id: string, favorite: boolean) {
    return request.put<Message>(`/ai/message/${id}/favorite`, {
      favorite,
    });
  },
};

// Runner/Chat APIs - Server manages messages
export const runnerAPI = {
  /**
   * Chat with AI using SSE stream
   * Server automatically:
   * 1. Creates user message
   * 2. Loads history for context
   * 3. Streams AI response
   * 4. Saves AI message after completion
   */
  async chatSSE(
    sessionId: string,
    content: string,
    options?: {
      providerId?: string;
      model?: string;
      temperature?: number;
      onChunk?: (chunk: any) => void;
      onComplete?: (fullContent: string) => void;
      onError?: (error: Error) => void;
    },
  ): Promise<void> {
    const token = localStorage.getItem('token');
    const baseURL = process.env.NEXT_PUBLIC_API_URL_PREFIX || '';

    const response = await fetch(`${baseURL}/ai/runner/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: token ? `Bearer ${token}` : '',
      },
      body: JSON.stringify({
        sessionId,
        content,
        providerId: options?.providerId || 'deepseek',
        model: options?.model || 'deepseek-chat',
        temperature: options?.temperature,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || `HTTP error! status: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No response body');
    }

    const decoder = new TextDecoder();
    let fullContent = '';

    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line in buffer

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const payload = line.slice(6).trim();
          if (payload === '[DONE]') continue;

          try {
            const chunk = JSON.parse(payload);
            // Strategy SSE returns { node, trace, type, token, step, timestamp }
            // Extract token field for content
            const token = chunk?.token || '';
            if (token) {
              fullContent += token;
            }
            options?.onChunk?.(chunk);
          } catch {
            // Ignore parse errors
          }
        }
      }

      options?.onComplete?.(fullContent);
    } catch (error) {
      options?.onError?.(error as Error);
      throw error;
    }
  },
};
