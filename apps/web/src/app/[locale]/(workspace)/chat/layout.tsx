'use client';
import { useEffect } from 'react';
import ChatAside from './_layout/chat-aside';
import SessionAside from './_layout/session-aside';
import { useChatStore } from '@/stores/chat';

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  const iniStore = useChatStore((state) => state.iniStore);
  useEffect(() => {
    iniStore();
  }, [iniStore]);
  return (
    <div className="flex h-screen w-full bg-[#f8f9fa] dark:bg-neutral-950 overflow-hidden font-['Inter',sans-serif] text-[#1a1d21] dark:text-neutral-100">
      <ChatAside />
      {children}
      <SessionAside />
    </div>
  );
}
