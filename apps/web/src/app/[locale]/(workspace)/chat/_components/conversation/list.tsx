'use client';

import { useEffect, useRef, memo, useCallback, useState } from 'react';
import { VList } from 'virtua';
import type { VListHandle } from 'virtua';
import { ArrowDownIcon, MessageSquare } from 'lucide-react';
import { useChatStore } from '@/stores/chat';
import { useTranslations } from 'next-intl';
import { MessageBubble } from './bubble';
import { MessageListSkeleton } from './skeleton';
import { Tooltip } from 'antd';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
}

interface MessageListProps {
  messages: Message[];
  isSendingMessage: boolean;
  isLoadingMessages: boolean;
}

// 单个消息组件 - 使用 memo 优化性能
const MessageItem = memo<{ message: Message }>(({ message }) => (
  <div className="py-4">
    <MessageBubble
      role={message.role}
      content={message.content || ''}
      isStreaming={message.isStreaming}
    />
  </div>
));

MessageItem.displayName = 'MessageItem';

const SCROLL_DEBOUNCE_MS = 80;
const AT_BOTTOM_THRESHOLD = 16;

const MessageList = memo<MessageListProps>(({ messages, isSendingMessage, isLoadingMessages }) => {
  const t = useTranslations('workspace.chat');
  const listRef = useRef<VListHandle | null>(null);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const { active } = useChatStore();

  const bufferSize = typeof window !== 'undefined' ? window.innerHeight : 0;

  const cleanupScrollTimer = useCallback(() => {
    if (scrollTimerRef.current) {
      clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = null;
    }
  }, []);

  const scrollToBottom = (smooth: boolean = false) => {
    const list = listRef.current;
    const targetIndex = messages.length - 1;
    if (!list || targetIndex < 0) {
      return;
    }
    console.log('🚀 ~ log smooth ~:', smooth);

    list.scrollToIndex(targetIndex, {
      align: 'end',
      smooth,
    });
  };

  const handleScroll = useCallback(() => {
    cleanupScrollTimer();
    scrollTimerRef.current = setTimeout(() => {
      const list = listRef.current;
      if (!list) return;
      const scrollOffset = list.scrollOffset ?? 0;
      const scrollSize = list.scrollSize ?? 0;
      const viewportSize = list.viewportSize ?? 0;
      const atBottom = scrollSize - scrollOffset - viewportSize <= AT_BOTTOM_THRESHOLD;
      setIsAtBottom(atBottom);
    }, SCROLL_DEBOUNCE_MS);
  }, [cleanupScrollTimer]);

  useEffect(() => {
    scrollToBottom();
  }, [active.sessionId]);

  if (messages.length === 0 && isLoadingMessages) {
    return (
      <div className="flex-1 overflow-y-auto px-3 py-10">
        <MessageListSkeleton />
      </div>
    );
  }

  if (messages.length === 0 && !isSendingMessage) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
        <MessageSquare className="w-12 h-12 mb-4 opacity-50" />
        <p className="text-sm">{t('emptyTitle')}</p>
        <p className="text-xs mt-1">{t('emptySubtitle')}</p>
      </div>
    );
  }

  const AutoScroll = memo(() => {
    const lastMessage = messages.at(-1);
    const lastMessageContentLength =
      typeof lastMessage?.content === 'string' ? lastMessage.content.length : 0;

    useEffect(() => {
      if (lastMessage?.isStreaming) {
        scrollToBottom(true);
      }
    }, [scrollToBottom, messages.length, lastMessageContentLength, lastMessage?.isStreaming]);

    return null;
  });

  return (
    <div className="relative flex-1 h-full w-full px-3">
      <div className="h-full w-full">
        <VList<Message>
          ref={listRef}
          data={messages}
          bufferSize={bufferSize}
          style={{ height: '100%', width: '100%' }}
          onScroll={handleScroll}
        >
          {(message, index) => {
            const isLastItem = index === messages.length - 1;
            return (
              <>
                <MessageItem key={message.id} message={message} />
                {isLastItem && <AutoScroll />}
              </>
            );
          }}
        </VList>
      </div>
      {!isAtBottom && (
        <div className="absolute bottom-0 right-4 p-2">
          <Tooltip title={t('scrollToBottom')}>
            <button
              onClick={() => scrollToBottom(true)}
              className="bg-white/70 text-gray-500 p-2 rounded-full border border-gray-200/70 backdrop-blur-md hover:bg-white/80"
            >
              <span className="sr-only">{t('scrollToBottom')}</span>
              <ArrowDownIcon className="w-5 h-5" />
            </button>
          </Tooltip>
        </div>
      )}
    </div>
  );
});

MessageList.displayName = 'MessageList';

export default MessageList;
