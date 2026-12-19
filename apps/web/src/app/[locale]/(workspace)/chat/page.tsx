'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Hash, PanelRight } from 'lucide-react';
import Robot from '@/components/robot';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useChatStore } from '@/stores/chat';
import { createSession } from '@/services/session';
import { fetchMessages } from '@/services/message';
import { fetchUsage } from '@/services/provider';

import type { Message } from './_components/conversation/list';
import MessageList from './_components/conversation/list';
import InputArea from './_components/input-area';
import ModelSelector from './_components/model-selector';
import { useRunnerChat } from './_hooks/use-runner-chat';
import { useModelSelection } from './_hooks/use-model-selection';
import { useLayoutSizeValue } from '@/hooks/use-layout-size';

export function isChatDefault(list: any): boolean {
  return list?.config?.isDefault === true;
}

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');

  const t = useTranslations('workspace.chat');

  const { chats, builtinChats, active, updateActive, loadSessions } = useChatStore();

  const activeChat = [...chats, ...builtinChats].find((chat) => chat.id === active.chatId) || null;
  const [prompt, setPrompt] = useState<Message | null>(null);
  const [streaming, setStreaming] = useState<Message | null>(null);
  const prevMessagesLengthRef = React.useRef<number>(0);
  const { toggleCollapsed, collapsed } = useLayoutSizeValue();
  const {
    providers: modelProviders,
    selection: modelSelection,
    loading: modelsLoading,
    saving: modelSaving,
    selectModel,
  } = useModelSelection();

  const { data: usageData, refetch: refetchUsage } = useQuery({
    queryKey: ['ai-usage-summary'],
    queryFn: () => fetchUsage({ page: 1, pageSize: 1 }),
    staleTime: 15_000,
  });
  const usageCount = Number((usageData as any)?.data?.summary?.totalTokens || 0);

  const {
    data: messages = [],
    refetch: refetchMessages,
    isFetching: isLoadingMessages,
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

  const { runChat, cancel, loading, streamText } = useRunnerChat({
    onStream: (data: any) => {
      if (!data?.token) return;
      setStreaming((prev) => ({
        ...prev!,
        content: prev!.content + data?.token || '',
      }));
    },
    onFinally: async () => {
      await Promise.all([refetchMessages(), refetchUsage()]);
      setStreaming(null);
      setPrompt(null);
    },
  });

  const uiMessages: Message[] = useMemo(() => {
    const list: Message[] = [...(messages as any[])];

    if (list.length !== prevMessagesLengthRef.current) {
      return list;
    }

    if (prompt?.id) list.push(prompt);
    if (streaming?.id) list.push(streaming);

    return list;
  }, [messages, prompt, streaming, loading]);

  const sendMessage = async () => {
    const content = inputText.trim();
    if (!content) return;
    if (!modelSelection) {
      toast.error(t('modelSelector.noModels'));
      return;
    }
    prevMessagesLengthRef.current = messages.length;
    setPrompt({
      id: 'PROMPT',
      role: 'user',
      content,
    });
    setStreaming({
      id: 'STREAMING',
      role: 'assistant',
      isStreaming: true,
      content: '',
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
        provider: modelSelection.provider,
        model: modelSelection.model,
        temperature: modelSelection.temperature ?? undefined,
      }).catch((error: any) => {
        toast.error(error?.message || t('sendFailed'));
      });
    } catch (error) {}
  };

  return (
    <main className="flex-1 flex flex-col h-full bg-white dark:bg-background border-x border-gray-100 dark:border-border relative min-w-0">
      <header className="h-16 flex items-center justify-between px-3 border-b border-gray-50/50 dark:border-border/50 backdrop-blur-md bg-white/80 dark:bg-background/80 sticky top-0 z-10">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-11 h-11 flex items-center justify-center text-2xl shadow-2xl">
            <Robot status="default" size={55} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm truncate">
                {activeChat?.title || t('titleFallback')}
              </span>
              <div className="flex items-center gap-1.5">
                <ModelSelector
                  providers={modelProviders}
                  selected={modelSelection}
                  loading={modelsLoading}
                  saving={modelSaving}
                  onChange={selectModel}
                />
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
            onClick={() => toggleCollapsed('right')}
            className="p-2.5 hover:bg-gray-100 rounded-lg text-gray-500 transition-all active:scale-90"
          >
            <PanelRight className="text-neutral-400 size-5 dark:text-neutral-500" />
          </button>
        </div>
      </header>

      <MessageList
        /** @ts-ignore */
        messages={uiMessages || []}
        isSendingMessage={loading}
        isLoadingMessages={isLoadingMessages}
      />

      <InputArea
        value={inputText}
        onChange={setInputText}
        onSend={sendMessage}
        onAbort={cancel}
        isSending={loading}
        disabled={loading}
        usageCount={usageCount}
      />
    </main>
  );
};

export default App;
