'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  LayoutGrid,
  Share2,
  Menu,
  Hash,
  PanelLeftOpen,
  PanelRightOpen,
  PanelRightClose,
} from 'lucide-react';
import Image from 'next/image';
import { useChatStore } from '@/stores/chatStore';
import MessageList from './_components/conversation/message-list';
import InputArea from './_components/input-area';

// --- Main Application Component ---
const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const searchParams = useSearchParams();
  const router = useRouter();
  const t = useTranslations('workspace.chat');

  // Use zustand store
  const {
    chatAsideCollapsed,
    sessionAsideCollapsed,
    activeChatGroup,
    activeSession,
    sessions,
    chatGroups,
    messages,
    streamingContent,
    isLoadingMessages,
    isSendingMessage,
    toggleChatAsideCollapsed,
    toggleSessionAsideCollapsed,
    loadChatGroups,
    initializeDefaultChat,
    setActiveChatGroup,
    setActiveSession,
    loadSessions,
    sendMessage,
    setOnSessionChange,
    setOnChatGroupChange,
  } = useChatStore();

  // Load chat groups on mount and handle URL params
  useEffect(() => {
    const init = async () => {
      await loadChatGroups();
      // If no chat groups, initialize default
      const { chatGroups: groups, activeChatGroup } = useChatStore.getState();
      if (groups.length === 0) {
        await initializeDefaultChat();
      }
    };
    init();
  }, [loadChatGroups, initializeDefaultChat]);

  // Load sessions when active chat group changes
  useEffect(() => {
    if (activeChatGroup) {
      loadSessions(activeChatGroup.id);
    }
  }, [activeChatGroup, loadSessions]);

  // Handle URL chat parameter (chat group)
  useEffect(() => {
    const chatId = searchParams.get('chat');
    if (chatId && chatGroups.length > 0 && activeChatGroup?.id !== chatId) {
      const targetChatGroup = chatGroups.find((g) => g.id === chatId);
      if (targetChatGroup) {
        setActiveChatGroup(targetChatGroup);
      }
    }
  }, [searchParams, chatGroups]);

  // Handle URL session parameter
  useEffect(() => {
    const sessionId = searchParams.get('session');
    const { activeChatGroup, activeSession } = useChatStore.getState();

    if (activeChatGroup) {
      if (sessionId) {
        // Only set active session if URL param differs from current
        if (activeSession?.id !== sessionId) {
          const targetSession = sessions.find((s) => s.id === sessionId);
          if (targetSession) {
            setActiveSession(targetSession);
          }
        }
      } else {
        // URL has no session param, clear active session if currently has one
        if (activeSession !== null) {
          setActiveSession(null);
        }
      }
    }
  }, [searchParams, sessions]);

  // Register URL sync callbacks - only sync when explicitly changed
  useEffect(() => {
    setOnChatGroupChange((chatGroupId: string | null) => {
      const pathname = window.location.pathname;
      const currentChatId = searchParams.get('chat');
      const currentSessionId = searchParams.get('session');

      // Build new query params
      const params = new URLSearchParams();
      if (chatGroupId) {
        params.set('chat', chatGroupId);
      }

      // Only update URL if the chat group actually changed
      const newSearch = params.toString();
      const currentSearch = currentChatId ? `chat=${currentChatId}` : '';

      if (newSearch !== currentSearch) {
        if (newSearch) {
          router.push(`${pathname}?${newSearch}`);
        } else {
          router.push(pathname);
        }
      }
    });

    setOnSessionChange((sessionId: string | null) => {
      const pathname = window.location.pathname;
      const currentChatId = searchParams.get('chat');
      const currentSessionId = searchParams.get('session');

      // Build query params with both chat and session
      const params = new URLSearchParams();
      if (currentChatId) {
        params.set('chat', currentChatId);
      }
      if (sessionId) {
        params.set('session', sessionId);
      }

      const newSearch = params.toString();
      if (newSearch) {
        router.push(`${pathname}?${newSearch}`);
      } else {
        router.push(pathname);
      }
    });
  }, [setOnChatGroupChange, setOnSessionChange, router, searchParams]);

  const handleSendMessage = async () => {
    if (!inputText.trim() || isSendingMessage) return;
    const content = inputText.trim();
    setInputText('');
    await sendMessage(content);
  };

  return (
    <main className="flex-1 flex flex-col bg-white border-x border-gray-100 relative min-w-0">
      {/* Header */}
      <header className="h-16 flex items-center justify-between px-3 border-b border-gray-50/50 backdrop-blur-md bg-white/80 sticky top-0 z-10">
        <div className="flex items-center gap-4 min-w-0">
          {chatAsideCollapsed && (
            <button
              type="button"
              className="p-2.5 hover:bg-gray-100 rounded-lg text-gray-500 transition-all active:scale-90"
              onClick={toggleChatAsideCollapsed}
            >
              <PanelLeftOpen className="size-5" strokeWidth={1.75} />
            </button>
          )}
          <div className="w-11 h-11 flex items-center justify-center text-2xl shadow-2xl">
            <Image
              src={'/images/chat.png'}
              className="shrink-0 rounded-full"
              width={35}
              height={35}
              alt="Avatar"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm truncate">
                {activeChatGroup?.title || t('titleFallback')}
              </span>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] bg-gray-50 text-gray-500 px-2 py-0.5 rounded-lg border border-gray-200 flex items-center gap-1.5 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 ring-2 ring-emerald-400/20" />
                  gpt-4
                </span>
                <span className="text-[10px] bg-gray-50 text-gray-500 px-2 py-0.5 rounded-lg border border-gray-200 flex items-center gap-1.5 font-medium">
                  <Hash className="w-3 h-3 text-gray-400" />
                  {messages.length}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            className="p-2.5 hover:bg-gray-100 rounded-lg text-gray-500 transition-all active:scale-90"
          >
            <LayoutGrid className="w-5 h-5" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            className="p-2.5 hover:bg-gray-100 rounded-lg text-gray-500 transition-all active:scale-90"
          >
            <Share2 className="w-5 h-5" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            className="p-2.5 hover:bg-gray-100 rounded-lg text-gray-500 transition-all active:scale-90"
            onClick={toggleSessionAsideCollapsed}
          >
            {sessionAsideCollapsed ? (
              <PanelRightOpen className="w-5 h-5" strokeWidth={1.75} />
            ) : (
              <PanelRightClose className="w-5 h-5" strokeWidth={1.75} />
            )}
          </button>
          <button
            type="button"
            className="p-2.5 hover:bg-gray-100 rounded-lg text-gray-500 transition-all active:scale-90"
          >
            <Menu className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>
      </header>

      {/* Messages List */}
      <MessageList
        /** @ts-ignore */
        messages={messages}
        streamingContent={streamingContent}
        isSendingMessage={isSendingMessage}
        isLoadingMessages={isLoadingMessages}
      />

      {/* Input Area */}
      <InputArea
        value={inputText}
        onChange={setInputText}
        onSend={handleSendMessage}
        isSending={isSendingMessage}
        disabled={!activeChatGroup}
      />
    </main>
  );
};

export default App;
