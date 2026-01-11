'use client';
import { useEffect } from 'react';
import ChatAside from './_layout/chat-aside';
import SessionAside from './_layout/session-aside';

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (!localStorage.getItem('token')) {
      window.location.href = `/login?redirect=${window.location.pathname}`;
    }
  }, []);
  return (
    <div className="flex h-screen w-full bg-[#f8f9fa] overflow-hidden font-['Inter',sans-serif] text-[#1a1d21]">
      <ChatAside />
      {children}
      <SessionAside />
    </div>
  );
}
