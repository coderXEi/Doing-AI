'use client';

import {
  Plus,
  Settings,
  Home,
  FileText,
  History,
  FolderOpen,
  Search,
  Command,
  ChevronDown,
  MessageSquare,
  Zap,
} from 'lucide-react';
import Image from 'next/image';
import type { Chat } from './mock-data';

interface ChatSidebarProps {
  selectedChat: Chat;
  onChatSelect: () => void;
}

const NavItem = ({ icon, active = false }: { icon: React.ReactNode; active?: boolean }) => (
  <div
    className={`p-2.5 rounded-xl cursor-pointer transition-all duration-200 group relative ${active ? 'bg-white shadow-sm ring-1 ring-zinc-200 text-zinc-950' : 'text-zinc-400 hover:text-zinc-600'}`}
  >
    {icon}
    {active && (
      <div className="absolute left-[-12px] top-1/2 -translate-y-1/2 w-1 h-5 bg-zinc-950 rounded-r-full" />
    )}
  </div>
);

export function ChatSidebar({ selectedChat, onChatSelect }: ChatSidebarProps) {
  const mockChats: Chat[] = [
    {
      id: '1',
      name: 'AI Agent',
      avatar: '/avatars/ai-agent.png',
      lastMessage: 'How can I help you today?',
      timestamp: '2 min ago',
    },
    {
      id: '2',
      name: 'Code Assistant',
      avatar: '/avatars/code-assistant.png',
      lastMessage: 'Here is the solution for your problem...',
      timestamp: '1 hour ago',
      unread: 2,
    },
    {
      id: '3',
      name: 'Writing Helper',
      avatar: '/avatars/writing-helper.png',
      lastMessage: 'I can help you improve your writing...',
      timestamp: '3 hours ago',
    },
    {
      id: '4',
      name: 'Data Analyst',
      avatar: '/avatars/data-analyst.png',
      lastMessage: 'Let me analyze that data for you...',
      timestamp: 'Yesterday',
    },
  ];

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-col items-center py-4">
        <div className="text-white font-black text-2xl italic select-none">L</div>
      </div>
      <div className="flex flex-col space-y-3">
        <NavItem icon={<MessageSquare size={22} />} active />
        <NavItem icon={<FileText size={22} />} />
        <NavItem icon={<FolderOpen size={22} />} />
        <NavItem icon={<Settings size={22} />} />
      </div>
      <div className="flex flex-col items-center space-y-4">
        <NavItem icon={<History size={20} />} />
        <NavItem icon={<Settings size={20} />} />
        <div className="mt-2 w-9 h-9 rounded-full ring-2 ring-zinc-200 overflow-hidden cursor-pointer hover:ring-blue-500 transition-all shadow-sm">
          <div className="w-full h-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
            <span className="text-sm font-semibold text-white">U</span>
          </div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto chat-scrollbar">
        <div className="px-4 py-3">
          <h3 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-3">
            Chats
          </h3>
          <div className="space-y-1">
            {mockChats.map((chat) => (
              <button
                key={chat.id}
                onClick={onChatSelect}
                className={`w-full p-3 rounded-xl transition-all text-left relative ${
                  selectedChat.id === chat.id
                    ? 'bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 shadow-sm'
                    : 'hover:bg-neutral-50 dark:hover:bg-neutral-700/50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="relative flex-shrink-0">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-sm">
                      <span className="text-sm font-semibold text-white">
                        {chat.name.charAt(0)}
                      </span>
                    </div>
                    {chat.unread && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium shadow-sm">
                        {chat.unread}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-semibold text-neutral-900 dark:text-white truncate">
                        {chat.name}
                      </p>
                      <span className="text-xs text-neutral-500 dark:text-neutral-400 flex-shrink-0">
                        {chat.timestamp}
                      </span>
                    </div>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400 truncate leading-relaxed">
                      {chat.lastMessage}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="p-4 border-t border-neutral-200 dark:border-neutral-700">
        <button className="w-full flex items-center justify-center space-x-2 p-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl transition-all duration-200 shadow-sm hover:shadow-md">
          <Plus className="w-5 h-5" />
          <span className="font-medium">New Chat</span>
        </button>
      </div>
    </div>
  );
}
