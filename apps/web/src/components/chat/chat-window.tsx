'use client';

import { useState, useRef, useEffect } from 'react';
import { Menu, Send, Paperclip, Smile, Mic } from 'lucide-react';
import type { Chat, Message } from './mock-data';
import { ChatInput } from './chat-input';

interface ChatWindowProps {
  selectedChat: Chat;
  messages: Message[];
  onSendMessage: (message: string) => void;
  onToggleSidebar: () => void;
}

export function ChatWindow({
  selectedChat,
  messages,
  onSendMessage,
  onToggleSidebar,
}: ChatWindowProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [inputValue, setInputValue] = useState('');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (inputValue.trim()) {
      onSendMessage(inputValue.trim());
      setInputValue('');
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-neutral-800">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800">
        <div className="flex items-center space-x-3">
          <button
            onClick={onToggleSidebar}
            className="md:hidden p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
          >
            <Menu className="w-5 h-5 text-neutral-600 dark:text-neutral-400" />
          </button>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-sm">
              <span className="text-sm font-semibold text-white">
                {selectedChat.name.charAt(0)}
              </span>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">
                {selectedChat.name}
              </h2>
              <p className="text-sm text-green-600 dark:text-green-400 flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span>
                Active now
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors">
            <Menu className="w-5 h-5 text-neutral-600 dark:text-neutral-400" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-neutral-50 to-white dark:from-neutral-900 dark:to-neutral-800 chat-scrollbar">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
          >
            <div
              className={`max-w-[75%] rounded-2xl px-4 py-3 shadow-sm ${
                message.sender === 'user'
                  ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white border border-neutral-200 dark:border-neutral-600'
                  : 'bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 text-neutral-900 dark:text-white border border-orange-200 dark:border-orange-700'
              }`}
            >
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
              <p
                className={`text-xs mt-2 font-medium ${
                  message.sender === 'user'
                    ? 'text-neutral-500 dark:text-neutral-400'
                    : 'text-orange-600 dark:text-orange-400'
                }`}
              >
                {formatTime(message.timestamp)}
              </p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions */}
      <div className="px-6 py-4 border-t border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800">
        <div className="mb-3">
          <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
            What can I help you with?
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="px-4 py-2 text-sm bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 rounded-full transition-all duration-200 font-medium text-neutral-700 dark:text-neutral-300">
            Summarize
          </button>
          <button className="px-4 py-2 text-sm bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 rounded-full transition-all duration-200 font-medium text-neutral-700 dark:text-neutral-300">
            Translate
          </button>
          <button className="px-4 py-2 text-sm bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 rounded-full transition-all duration-200 font-medium text-neutral-700 dark:text-neutral-300">
            Explain
          </button>
          <button className="px-4 py-2 text-sm bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 rounded-full transition-all duration-200 font-medium text-neutral-700 dark:text-neutral-300">
            Code
          </button>
        </div>
      </div>

      {/* Input */}
      <ChatInput value={inputValue} onChange={setInputValue} onSend={handleSendMessage} />
    </div>
  );
}
