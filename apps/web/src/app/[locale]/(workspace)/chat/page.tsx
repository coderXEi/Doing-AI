'use client';

import React, { useState, useMemo } from 'react';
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
import { useQuery } from '@tanstack/react-query';
import { useChatStore } from '@/stores/chat';
import { createSession } from '@/services/session';
import { fetchMessages } from '@/services/message';

import MessageList from './_components/conversation/message-list';
import InputArea from './_components/input-area';
import { useRunnerChat } from './_hooks/use-runner-chat';

export function isChatDefault(list: any): boolean {
  return list?.config?.isDefault === true;
}

// --- Main Application Component ---
const App: React.FC = () => {
  const [inputText, setInputText] = useState('');

  const t = useTranslations('workspace.chat');

  const {
    chatAsideCollapsed,
    sessionAsideCollapsed,
    chats,
    builtinChats,
    active,
    updateActive,
    toggleChatAsideCollapsed,
    toggleSessionAsideCollapsed,
    loadSessions,
  } = useChatStore();
  const activeChat = [...chats, ...builtinChats].find((chat) => chat.id === active.chatId) || null;
  const [streaming, setStreaming] = useState<any>({});

  const {
    data: messages = [],
    refetch: refetchMessages,
    isLoading: isLoadingMessages,
  } = useQuery({
    queryKey: ['messages', active.chatId, active.sessionId],
    queryFn: async () => {
      if (!active.chatId || !active.sessionId) {
        return [];
      }
      const res = await fetchMessages({
        page: 1,
        pageSize: 200,
        chatId: active.chatId,
        sessionId: active.sessionId,
      });
      return res?.data?.items || [];
    },
  });

  const uiMessages = useMemo(() => {
    if (streaming.id) {
      return [...messages, streaming];
    }
    return messages;
  }, [messages, streaming]);

  const { runChat, loading, streamText } = useRunnerChat({
    onStream: (data: any) => {
      // console.log('🚀 ~ log data ~:', data);
    },
    onFinally: () => {
      setStreaming({});
      refetchMessages();
    },
  });

  const sendMessage = async () => {
    const content = inputText.trim();
    if (!content) return;
    setStreaming({
      id: new Date().getTime().toString(),
      role: 'user',
      content,
    });
    setInputText('');
    try {
      let sessionId = active.sessionId;
      if (!sessionId) {
        const firstLine = content.slice(0, 30) + (content.length > 30 ? '...' : '');
        const res = await createSession({ chatId: active.chatId, title: firstLine });
        const session = (res as any)?.data || res;
        if (!session?.id) {
          throw new Error('Failed to create session');
        }
        sessionId = session.id;
        await updateActive({
          sessionId,
        });
        await loadSessions(active.chatId);
      }

      if (!sessionId) {
        throw new Error('Missing session');
      }

      runChat({
        sessionId,
        content,
        chatId: activeChat?.id,
        provider: 'deepseek',
        model: 'deepseek-chat',
      });
    } catch (error) {}
  };

  return (
    <main className="flex-1 flex flex-col bg-white dark:bg-background border-x border-gray-100 dark:border-border relative min-w-0">
      {/* Header */}
      <header className="h-16 flex items-center justify-between px-3 border-b border-gray-50/50 dark:border-border/50 backdrop-blur-md bg-white/80 dark:bg-background/80 sticky top-0 z-10">
        <div className="flex items-center gap-4 min-w-0">
          {chatAsideCollapsed && (
            <button
              type="button"
              className="p-2.5 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-lg text-gray-500 dark:text-neutral-400 transition-all active:scale-90"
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
                {activeChat?.title || t('titleFallback')}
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
            className="p-2.5 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-lg text-gray-500 dark:text-neutral-400 transition-all active:scale-90"
          >
            <Menu className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>
      </header>

      {/* Messages List */}
      <MessageList
        /** @ts-ignore */
        messages={uiMessages || []}
        streamingContent={streamText}
        isSendingMessage={loading}
        isLoadingMessages={isLoadingMessages}
      />

      {/* Input Area */}
      <InputArea
        value={inputText}
        onChange={setInputText}
        onSend={sendMessage}
        isSending={loading}
        disabled={loading}
      />
    </main>
  );
};

export default App;
