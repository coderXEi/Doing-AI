'use client';

import React, { useEffect, useState, memo } from 'react';
import { CodeHighlighter, Mermaid } from '@ant-design/x';
import { XMarkdown } from '@ant-design/x-markdown';
import type { ComponentProps } from '@ant-design/x-markdown';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useUser } from '@/provider/workspace';
import '@ant-design/x-markdown/themes/light.css';
import '@ant-design/x-markdown/themes/dark.css';

interface MessageBubbleProps {
  role: 'user' | 'assistant' | 'system';
  content: string;
  isStreaming?: boolean;
  avatar?: React.ReactNode;
  className?: string;
}

const Code: React.FC<ComponentProps> = (props) => {
  const { className, children } = props;
  const lang = className?.match(/language-(\w+)/)?.[1] || '';

  if (typeof children !== 'string') return null;
  if (lang === 'mermaid') {
    return <Mermaid>{children}</Mermaid>;
  }
  return <CodeHighlighter lang={lang}>{children}</CodeHighlighter>;
};

/** User message bubble */
const UserBubble: React.FC<{ content: string; avatar?: React.ReactNode }> = ({
  content,
  avatar,
}) => (
  <div className="flex items-start gap-4 justify-end">
    <div className="flex flex-col items-center pl-14">
      <div
        style={{
          borderRadius: 12,
          border: '1px solid rgba(238,238,238,0.66)',
        }}
        className="bg-white px-3 py-2  text-[14px] text-gray-800 shadow-sm leading-relaxed whitespace-pre-wrap"
      >
        {content}
      </div>
    </div>
    {avatar || (
      <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
        <Image
          src={
            'https://img.clerk.com/eyJ0eXBlIjoicHJveHkiLCJzcmMiOiJodHRwczovL2ltYWdlcy5jbGVyay5kZXYvb2F1dGhfZ2l0aHViL2ltZ18zMVJQeVNaTWNueUN3dnIxdkh2U3ZEczV5R0YifQ'
          }
          className="shrink-0 rounded-full"
          width={40}
          height={40}
          alt="Avatar"
        />
      </div>
    )}
  </div>
);

/** Assistant message bubble with markdown support */
const AssistantBubble: React.FC<{
  content: string;
  isStreaming?: boolean;
  avatar?: React.ReactNode;
}> = ({ content, isStreaming, avatar }) => {
  const t = useTranslations('workspace.chat');
  const [isDark, setIsDark] = useState(false);
  const { theme } = useTheme();

  useEffect(() => {
    setIsDark(theme === 'dark');
  }, [theme]);

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex items-center gap-4">
        {avatar || (
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shadow-2xl">
            <Image
              src={'/images/chat.png'}
              className="shrink-0 rounded-full"
              width={35}
              height={35}
              alt="Avatar"
            />
          </div>
        )}
        <span className="text-[13px] font-bold text-gray-400 dark:text-gray-500 tracking-wide">
          {t('assistantName')}{' '}
          {isStreaming && <span className="text-blue-500 animate-pulse">●</span>}
        </span>
      </div>
      <div
        className={`pl-4 pr-14 text-[15px] leading-relaxed prose prose-sm max-w-none ${isDark ? 'text-gray-200 dark:prose-invert' : 'text-gray-700'}`}
      >
        {content ? (
          <XMarkdown
            className={isDark ? 'x-markdown-dark' : 'x-markdown-light'}
            content={content}
            streaming={{
              enableAnimation: isStreaming,
            }}
            components={{ code: Code }}
            paragraphTag="div"
          />
        ) : null}
      </div>
    </div>
  );
};

const MessageBubbleInner: React.FC<MessageBubbleProps> = ({
  role,
  content,
  isStreaming = false,
  avatar,
  className = '',
}) => {
  const { user } = useUser();
  if (role === 'user') {
    return (
      <div className={className}>
        <UserBubble content={content} avatar={avatar || user?.avatar} />
      </div>
    );
  }

  if (role === 'assistant') {
    return (
      <div className={className}>
        <AssistantBubble content={content} isStreaming={isStreaming} avatar={avatar} />
      </div>
    );
  }

  // System messages (optional, usually hidden)
  return null;
};

export const MessageBubble = memo(MessageBubbleInner);

export default MessageBubble;
