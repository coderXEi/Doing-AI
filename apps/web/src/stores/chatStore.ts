import { create } from 'zustand';
import {
  chatAPI,
  sessionAPI,
  messageAPI,
  runnerAPI,
  isChatGroupDefault,
} from '@/services/chat-api';
import type { ChatGroup, Session, Message } from '@/services/chat-api';

interface ChatState {
  // Data
  chatGroups: ChatGroup[];
  activeChatGroup: ChatGroup | null;
  sessions: Session[];
  activeSession: Session | null;
  messages: Message[];
  streamingContent: string; // Current streaming AI response

  // UI State
  chatAsideCollapsed: boolean;
  sessionAsideCollapsed: boolean;

  // Loading states
  isLoadingChats: boolean;
  isLoadingSessions: boolean;
  isLoadingMessages: boolean;
  isSendingMessage: boolean;

  // URL sync callbacks
  onSessionChange?: (sessionId: string | null) => void;
  onChatGroupChange?: (chatGroupId: string | null) => void;

  // Actions - Chat Groups
  loadChatGroups: () => Promise<void>;
  initializeDefaultChat: () => Promise<ChatGroup | null>;
  setActiveChatGroup: (chatGroup: ChatGroup | null) => void;
  createChatGroup: (
    name: string,
    description?: string,
    systemPrompt?: string,
  ) => Promise<ChatGroup | null>;
  updateChatGroup: (id: string, data: Partial<ChatGroup>) => Promise<void>;
  deleteChatGroup: (id: string) => Promise<void>;

  // Actions - Sessions
  loadSessions: (chatGroupId: string) => Promise<void>;
  setActiveSession: (session: Session | null) => void;
  createSession: (chatGroupId: string, title?: string) => Promise<Session | null>;
  updateSession: (id: string, data: Partial<Session>) => Promise<void>;
  deleteSession: (id: string) => Promise<void>;
  setOnSessionChange: (callback: (sessionId: string | null) => void) => void;
  setOnChatGroupChange: (callback: (chatGroupId: string | null) => void) => void;

  // Actions - Messages
  loadMessages: (sessionId: string) => Promise<void>;
  sendMessage: (content: string) => Promise<void>;
  clearMessages: () => void;

  // Actions - UI
  toggleChatAsideCollapsed: () => void;
  toggleSessionAsideCollapsed: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  // Initial state
  chatGroups: [],
  activeChatGroup: null,
  sessions: [],
  activeSession: null,
  messages: [],
  streamingContent: '',
  chatAsideCollapsed: false,
  sessionAsideCollapsed: false,
  isLoadingChats: false,
  isLoadingSessions: false,
  isLoadingMessages: false,
  isSendingMessage: false,
  onSessionChange: undefined,
  onChatGroupChange: undefined,

  // Load all chat groups for user
  loadChatGroups: async () => {
    set({ isLoadingChats: true });
    try {
      const res = await chatAPI.listChatGroups(1, 100);
      const groups = (res as any)?.data?.items || (res as any)?.items || [];
      set({ chatGroups: groups });

      // Auto-select default chat if no active chat
      const { activeChatGroup } = get();
      if (!activeChatGroup && groups.length > 0) {
        // Check config.isDefault using helper function
        const defaultChat = groups.find((g: ChatGroup) => isChatGroupDefault(g)) || groups[0];
        set({ activeChatGroup: defaultChat });
        // Don't load sessions here, let the component handle it
      }
    } catch (error) {
      console.error('Failed to load chat groups:', error);
    } finally {
      set({ isLoadingChats: false });
    }
  },

  // Initialize default chat for new user
  initializeDefaultChat: async () => {
    try {
      const res = await chatAPI.initializeDefaultChat();
      const chat = (res as any)?.data || res;
      await get().loadChatGroups();
      return chat;
    } catch (error) {
      console.error('Failed to initialize default chat:', error);
      return null;
    }
  },

  setActiveChatGroup: (chatGroup) => {
    const { activeChatGroup: currentChatGroup } = get();

    // Skip if chat group didn't actually change
    if (currentChatGroup?.id === chatGroup?.id) {
      return;
    }

    set({ activeChatGroup: chatGroup, messages: [], activeSession: null, sessions: [] });

    // Trigger URL sync callback
    const { onChatGroupChange } = get();
    if (onChatGroupChange) {
      onChatGroupChange(chatGroup?.id ?? null);
    }

    if (chatGroup) {
      get().loadSessions(chatGroup.id);
    }
  },

  createChatGroup: async (name, description, systemPrompt) => {
    try {
      const res = await chatAPI.createChatGroup(name, description, systemPrompt);
      const chat = (res as any)?.data || res;
      await get().loadChatGroups();
      return chat;
    } catch (error) {
      console.error('Failed to create chat group:', error);
      return null;
    }
  },

  updateChatGroup: async (id, data) => {
    try {
      await chatAPI.updateChatGroup(
        id,
        data.title ?? undefined,
        data.description ?? undefined,
        data.config?.systemPrompt,
        data.config?.avatar,
      );
      await get().loadChatGroups();
    } catch (error) {
      console.error('Failed to update chat group:', error);
    }
  },

  deleteChatGroup: async (id) => {
    try {
      await chatAPI.deleteChatGroup(id);
      const { activeChatGroup } = get();
      if (activeChatGroup?.id === id) {
        set({ activeChatGroup: null, activeSession: null, messages: [] });
      }
      await get().loadChatGroups();
    } catch (error) {
      console.error('Failed to delete chat group:', error);
    }
  },

  // Load sessions for a chat group
  loadSessions: async (chatGroupId) => {
    set({ isLoadingSessions: true, sessions: [] });
    try {
      const res = await sessionAPI.listSessionsByChatGroup(chatGroupId);
      const sessions = (res as any)?.data?.items || (res as any)?.items || [];
      set({ sessions });

      // Don't auto-select, let URL param or user decide
    } catch (error) {
      console.error('Failed to load sessions:', error);
    } finally {
      set({ isLoadingSessions: false });
    }
  },

  setActiveSession: (session) => {
    const { activeSession: currentSession } = get();

    // Skip if session didn't actually change
    if (currentSession?.id === session?.id) {
      return;
    }

    set({ activeSession: session, messages: [] });
    // Trigger URL sync callback
    const { onSessionChange } = get();
    if (onSessionChange) {
      onSessionChange(session?.id ?? null);
    }
    if (session) {
      get().loadMessages(session.id);
    }
  },

  createSession: async (chatGroupId, title) => {
    try {
      const res = await sessionAPI.createSession(chatGroupId, title);
      const session = (res as any)?.data || res;
      await get().loadSessions(chatGroupId);
      set({ activeSession: session });
      return session;
    } catch (error) {
      console.error('Failed to create session:', error);
      return null;
    }
  },

  updateSession: async (id, data) => {
    try {
      await sessionAPI.updateSession(
        id,
        data.title ?? undefined,
        data.description ?? undefined,
        data.pinned,
      );
      const { activeChatGroup } = get();
      if (activeChatGroup) {
        await get().loadSessions(activeChatGroup.id);
      }
    } catch (error) {
      console.error('Failed to update session:', error);
    }
  },

  deleteSession: async (id) => {
    try {
      await sessionAPI.deleteSession(id);
      const { activeChatGroup, activeSession } = get();
      if (activeSession?.id === id) {
        set({ activeSession: null, messages: [] });
      }
      if (activeChatGroup) {
        await get().loadSessions(activeChatGroup.id);
      }
    } catch (error) {
      console.error('Failed to delete session:', error);
    }
  },

  // Load messages for a session
  loadMessages: async (sessionId) => {
    set({ isLoadingMessages: true, messages: [] });
    try {
      const res = await messageAPI.listMessagesBySession(sessionId);
      const msgs = (res as any)?.data?.items || (res as any)?.items || [];
      // Reverse to show oldest first
      set({ messages: msgs.reverse() });
    } catch (error) {
      console.error('Failed to load messages:', error);
    } finally {
      set({ isLoadingMessages: false });
    }
  },

  // Send a message - server manages message creation
  // 1. Auto-create session if needed
  // 2. Call runner/chat API which:
  //    - Creates user message
  //    - Loads history for context
  //    - Streams AI response
  //    - Creates AI message after completion
  // 3. Reload messages after completion
  sendMessage: async (content) => {
    const { activeChatGroup, activeSession } = get();
    if (!activeChatGroup || !content.trim()) return;

    set({ isSendingMessage: true, streamingContent: '' });
    try {
      let session = activeSession;

      // Auto-create session on first message
      if (!session) {
        const firstLine = content.slice(0, 30) + (content.length > 30 ? '...' : '');
        session = await get().createSession(activeChatGroup.id, firstLine);
        if (!session) throw new Error('Failed to create session');
        // Trigger URL sync callback after creating new session
        const { onSessionChange } = get();
        if (onSessionChange) {
          onSessionChange(session.id);
        }
      }

      // Call runner API - server handles message creation
      await runnerAPI.chatSSE(session.id, content.trim(), {
        onChunk: (chunk) => {
          // Strategy SSE returns { node, trace, type, token, step, timestamp }
          // Extract token field for streaming display
          const token = chunk?.token || '';
          if (token) {
            set((state) => ({ streamingContent: state.streamingContent + token }));
          }
        },
        onComplete: async () => {
          // Clear streaming content and reload messages
          set({ streamingContent: '' });
          await get().loadMessages(session!.id);
        },
        onError: (error) => {
          console.error('Chat stream error:', error);
          set({ streamingContent: '' });
        },
      });
    } catch (error) {
      console.error('Failed to send message:', error);
      set({ streamingContent: '' });
    } finally {
      set({ isSendingMessage: false });
    }
  },

  clearMessages: () => set({ messages: [], streamingContent: '' }),

  setOnSessionChange: (callback) => {
    set({ onSessionChange: callback });
  },

  setOnChatGroupChange: (callback) => {
    set({ onChatGroupChange: callback });
  },

  toggleChatAsideCollapsed: () => {
    set((state) => ({ chatAsideCollapsed: !state.chatAsideCollapsed }));
  },

  toggleSessionAsideCollapsed: () => {
    set((state) => ({ sessionAsideCollapsed: !state.sessionAsideCollapsed }));
  },
}));
