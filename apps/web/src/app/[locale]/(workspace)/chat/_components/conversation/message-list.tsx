'use client';

import React, { memo, useEffect, useRef, useCallback } from 'react';
import { MessageSquare } from 'lucide-react';
import { MessageBubble } from './message-bubble';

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

const MessageList = memo<MessageListProps>(
  ({ messages, streamingContent, isSendingMessage, isLoadingMessages }) => {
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
        {isLoadingMessages && (
          <div className="flex justify-center py-8">
            <div className="text-gray-400 text-sm">加载消息中...</div>
          </div>
        )}

        {!isLoadingMessages && messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <MessageSquare className="w-12 h-12 mb-4 opacity-50" />
            <p className="text-sm">开始新的对话吧</p>
            <p className="text-xs mt-1">发送第一条消息将自动创建会话</p>
          </div>
        )}

        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            role={message.role as 'user' | 'assistant'}
            content={message.content || ''}
          />
        ))}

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
