'use client';

import React, { memo, useEffect, useRef, useCallback } from 'react';
import { MessageSquare } from 'lucide-react';
import { MessageBubble } from './message-bubble';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslations } from 'next-intl';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface MessageListProps {
  messages: Message[];
  streamingContent: string;
  isSendingMessage: boolean;
  isLoadingMessages: boolean;
}

const MessageListSkeleton = () => {
  return (
    <div className="space-y-8 py-4">
      {/* User message skeleton */}
      <div className="flex items-start gap-4 justify-end">
        <div className="flex flex-col items-end gap-2 max-w-[80%]">
          <Skeleton className="h-10 w-48 rounded-[12px]" />
        </div>
        <Skeleton className="w-10 h-10 rounded-full shrink-0" />
      </div>

      {/* Assistant message skeleton */}
      <div className="flex flex-col gap-4 w-full">
        <div className="flex items-center gap-4">
          <Skeleton className="w-11 h-11 rounded-2xl shrink-0" />
          <Skeleton className="h-4 w-24 rounded" />
        </div>
        <div className="pl-4 pr-14 space-y-2">
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-[90%] rounded" />
          <Skeleton className="h-4 w-[95%] rounded" />
        </div>
      </div>

      {/* User message skeleton 2 */}
      <div className="flex items-start gap-4 justify-end">
        <div className="flex flex-col items-end gap-2 max-w-[80%]">
          <Skeleton className="h-10 w-32 rounded-[12px]" />
        </div>
        <Skeleton className="w-10 h-10 rounded-full shrink-0" />
      </div>
    </div>
  );
};

const MessageList = memo<MessageListProps>(
  ({ messages, streamingContent, isSendingMessage, isLoadingMessages }) => {
    const t = useTranslations('workspace.chat');
    const scrollRef = useRef<HTMLDivElement>(null);
    const bottomRef = useRef<HTMLDivElement>(null);
    const isUserScrollingRef = useRef(false);

    // 滚动到底部
    const scrollToBottom = useCallback(() => {
      if (bottomRef.current) {
        bottomRef.current.scrollIntoView({
          behavior: 'smooth',
          block: 'end',
        });
      }
    }, []);

    // 初始加载完成后滚动到底部
    useEffect(() => {
      if (!isLoadingMessages && messages.length > 0) {
        // 延迟确保 DOM 渲染完成
        const timer = setTimeout(() => scrollToBottom(), 50);
        return () => clearTimeout(timer);
      }
    }, [isLoadingMessages, scrollToBottom]);

    // 新消息时滚动到底部
    useEffect(() => {
      if (!isUserScrollingRef.current) {
        scrollToBottom();
      }
    }, [messages.length, scrollToBottom]);

    // 流式输出时持续滚动到底部
    useEffect(() => {
      if (isSendingMessage && streamingContent) {
        scrollToBottom();
      }
    }, [streamingContent, isSendingMessage, scrollToBottom]);

    // 开始发送消息时滚动到底部
    useEffect(() => {
      if (isSendingMessage) {
        isUserScrollingRef.current = false;
        scrollToBottom();
      }
    }, [isSendingMessage, scrollToBottom]);

    // 检测用户是否手动滚动
    useEffect(() => {
      const container = scrollRef.current;
      if (!container) return;

      const handleScroll = () => {
        const { scrollTop, scrollHeight, clientHeight } = container;
        const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
        isUserScrollingRef.current = !isAtBottom;
      };

      container.addEventListener('scroll', handleScroll, { passive: true });
      return () => container.removeEventListener('scroll', handleScroll);
    }, []);

    return (
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-10 space-y-8">
        {isLoadingMessages ? (
          <MessageListSkeleton />
        ) : (
          <>
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                <MessageSquare className="w-12 h-12 mb-4 opacity-50" />
                <p className="text-sm">{t('emptyTitle')}</p>
                <p className="text-xs mt-1">{t('emptySubtitle')}</p>
              </div>
            )}

            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                role={message.role as 'user' | 'assistant'}
                content={message.content || ''}
              />
            ))}
          </>
        )}

        {/* Streaming response */}
        {isSendingMessage && (
          <MessageBubble role="assistant" content={streamingContent} isStreaming />
        )}

        {/* 底部锚点，用于滚动定位 */}
        <div ref={bottomRef} />
      </div>
    );
  },
);

MessageList.displayName = 'MessageList';

export default MessageList;
