'use client';

import { useEffect, useRef, memo, useCallback, useState } from 'react';
import type { VirtuosoHandle } from 'react-virtuoso';
import { Virtuoso } from 'react-virtuoso';
import { MessageSquare } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { MessageBubble } from './message-bubble';
import { MessageListSkeleton } from './message-skeleton';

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

const MessageList = memo<MessageListProps>(({ messages, isSendingMessage, isLoadingMessages }) => {
  const t = useTranslations('workspace.chat');
  const virtuosoRef = useRef<VirtuosoHandle>(null);
  // const [isAtBottom, setIsAtBottom] = useState(true);

  const overscan = typeof window !== 'undefined' ? window.innerHeight * 3 : 500;

  const followOutput = useCallback(
    (isAtBottom: boolean) => {
      if (isSendingMessage) return 'smooth';
      return isAtBottom ? 'smooth' : false;
    },
    [isSendingMessage],
  );

  // 首次加载状态
  if (messages.length === 0 && isLoadingMessages) {
    return (
      <div className="flex-1 overflow-y-auto px-3 py-10">
        <MessageListSkeleton />
      </div>
    );
  }

  // 空状态
  if (messages.length === 0 && !isSendingMessage) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
        <MessageSquare className="w-12 h-12 mb-4 opacity-50" />
        <p className="text-sm">{t('emptyTitle')}</p>
        <p className="text-xs mt-1">{t('emptySubtitle')}</p>
      </div>
    );
  }

  return (
    <div className="flex-1 h-full w-full px-3">
      <Virtuoso<Message>
        ref={virtuosoRef}
        data={messages}
        itemContent={(_, message) => <MessageItem message={message} />}
        // atBottomStateChange={setIsAtBottom}
        computeItemKey={(_, message) => message.id}
        initialTopMostItemIndex={messages.length - 1}
        increaseViewportBy={overscan}
        alignToBottom={false}
        followOutput={followOutput}
      />
    </div>
  );
});

MessageList.displayName = 'MessageList';

export default MessageList;
