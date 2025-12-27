'use client';

import { useState } from 'react';
import { ChatSidebar } from './chat-sidebar';
import { ChatWindow } from './chat-window';
import type { Chat, Message } from './mock-data';
import './animations.css';

interface ChatLayoutProps {
  selectedChat: Chat;
  messages: Message[];
  onSendMessage: (message: string) => void;
}

export function ChatLayout({ selectedChat, messages, onSendMessage }: ChatLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-full bg-white dark:bg-neutral-800">
      {/* Mobile sidebar backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
        fixed md:relative inset-y-0 left-0 z-50 
        w-80 bg-white dark:bg-neutral-800 border-r border-neutral-200 dark:border-neutral-700
        transform transition-transform duration-200 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}
      >
        <ChatSidebar selectedChat={selectedChat} onChatSelect={() => setIsSidebarOpen(false)} />
      </div>

      {/* Main chat window */}
      <div className="flex-1 flex flex-col min-w-0">
        <ChatWindow
          selectedChat={selectedChat}
          messages={messages}
          onSendMessage={onSendMessage}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        />
      </div>
    </div>
  );
}
