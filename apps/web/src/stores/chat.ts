'use client';

import { create } from 'zustand';
import { fetchChatList, fetchBuiltinChat, updateChat } from '@/services/chat';
import { fetchSessions, updateSession } from '@/services/session';

type ChatGroup = Chat.ChatGroup;
type Session = Chat.Session;

const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
function syncParamToUrl(p: URLSearchParams) {
  const url = `${window.location.pathname}?${p.toString()}`;
  window.history.replaceState({}, '', url);
}

/** 只管理 chat 和 session */
interface ChatState {
  /** ———————— state —————————— */
  chats: any[];
  builtinChats: any[];
  sessions: Session[];
  active: {
    chatId: string;
    sessionId?: string;
  };
  loading: {
    builtinChat: boolean;
    chat: boolean;
    session: boolean;
  };
  /** ———————— action —————————— */
  loadBuiltinChats: () => Promise<void>;
  loadChats: () => Promise<void>;
  updateChats: (id: string, data: Partial<ChatGroup>) => Promise<void>;
  loadSessions: (chatId: string) => Promise<void>;
  updateSessions: (chatId: string, data: Partial<ChatGroup>) => Promise<void>;
  updateActive: (params: { chatId?: string; sessionId?: string }) => Promise<void>;

  iniStore: () => Promise<void>;

  // UI State
  chatAsideCollapsed: boolean;
  sessionAsideCollapsed: boolean;

  // Actions - UI
  toggleChatAsideCollapsed: (collapsed?: boolean) => void;
  toggleSessionAsideCollapsed: (collapsed?: boolean) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  builtinChats: [],
  chats: [],
  sessions: [],
  active: {
    chatId: params.get('id') || '',
    sessionId: params.get('session') || '',
  },
  loading: {
    builtinChat: false,
    chat: false,
    session: false,
  },
  chatAsideCollapsed: false,
  sessionAsideCollapsed: false,

  loadBuiltinChats: async () => {
    set((state) => ({ loading: { ...state.loading, builtinChat: true } }));
    try {
      const res = await fetchBuiltinChat({ page: 1, pageSize: 100 });
      const builtinChats = (res as any)?.data?.items || (res as any)?.items || [];
      set((state) => ({
        builtinChats,
        loading: { ...state.loading, builtinChat: false },
      }));
    } catch (error) {
      console.error('Failed to load chat groups:', error);
      set((state) => ({ loading: { ...state.loading, builtinChat: false } }));
    }
  },

  loadChats: async () => {
    set((state) => ({ loading: { ...state.loading, chat: true } }));
    try {
      const res = await fetchChatList({ page: 1, pageSize: 100 });
      const chats = (res as any)?.data?.items || (res as any)?.items || [];
      set((state) => ({
        chats,
        loading: { ...state.loading, chat: false },
      }));
    } catch (error) {
      console.error('Failed to load chat groups:', error);
      set((state) => ({ loading: { ...state.loading, chat: false } }));
    }
  },

  updateChats: async (id, data) => {
    try {
      const config =
        data.config?.systemPrompt || data.config?.avatar
          ? {
              systemPrompt: data.config?.systemPrompt,
              avatar: data.config?.avatar,
            }
          : undefined;
      await updateChat(id, {
        title: data.title ?? undefined,
        description: data.description ?? undefined,
        config,
      });
      await get().loadChats();
    } catch (error) {
      console.error('Failed to update chat group:', error);
    }
  },

  loadSessions: async (chatId) => {
    set((state) => ({ loading: { ...state.loading, session: true } }));
    try {
      const res = await fetchSessions({ chatId, page: 1, pageSize: 20 });
      const sessions = (res as any)?.data?.items || (res as any)?.items || [];
      set((state) => ({
        sessions,
        loading: { ...state.loading, session: false },
      }));
    } catch (error) {
      console.error('Failed to load sessions:', error);
      set((state) => ({ loading: { ...state.loading, session: false } }));
    }
  },

  updateSessions: async (id, data) => {
    try {
      await updateSession(id, {
        title: data.title ?? undefined,
        description: data.description ?? undefined,
        pinned: data.pinned ?? undefined,
      });
      const { active } = get();
      if (active.chatId) {
        await get().loadSessions(active.chatId);
      }
    } catch (error) {
      console.error('Failed to update session:', error);
    }
  },

  iniStore: async () => {
    await get().loadBuiltinChats();
    const pChatId = params.get('id');
    const pSessionId = params.get('session');
    console.log('🚀 ~ log pChatId ~:', pChatId, window.location);

    const { active } = get();
    /** url 上没有 默认聚焦第一个内置 */
    if (!pChatId && get().builtinChats.length > 0) {
      const [firstBuiltinChat] = get().builtinChats;
      if (pChatId !== firstBuiltinChat.id) {
        set(() => ({
          active: { chatId: firstBuiltinChat.id },
        }));
        await get().loadSessions(firstBuiltinChat.id);
        params.set('id', firstBuiltinChat.id);
        syncParamToUrl(params);
      }
    }
    await get().loadChats();
    if (active.chatId) {
      await get().loadSessions(active.chatId);
      params.set('id', active.chatId);
      syncParamToUrl(params);
    }
    set(() => ({
      active: {
        chatId: pChatId || get().active.chatId,
        sessionId: pSessionId || get().active.sessionId,
      },
    }));
  },

  updateActive: async ({ chatId, sessionId }: { chatId?: string; sessionId?: string }) => {
    if (chatId && !sessionId) {
      set((state) => ({ active: { ...state.active, chatId } }));
      params.set('id', chatId);
      syncParamToUrl(params);
    }

    if (sessionId && !chatId) {
      set((state) => ({ active: { ...state.active, sessionId } }));
      params.set('session', sessionId);
      syncParamToUrl(params);
    }
    if (chatId) {
      set((state) => ({ active: { ...state.active, chatId, sessionId } }));
      await get().loadSessions(chatId);
      params.set('id', chatId);
      if (sessionId) {
        params.set('session', sessionId);
      } else {
        params.delete('session');
      }
      syncParamToUrl(params);
    }
  },

  toggleChatAsideCollapsed: (collapsed?: boolean) => {
    set((state) => ({ chatAsideCollapsed: collapsed ?? !state.chatAsideCollapsed }));
  },

  toggleSessionAsideCollapsed: (collapsed?: boolean) => {
    set((state) => ({ sessionAsideCollapsed: collapsed ?? !state.sessionAsideCollapsed }));
  },
}));
