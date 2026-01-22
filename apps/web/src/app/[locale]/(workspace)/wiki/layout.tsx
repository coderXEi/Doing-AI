'use client';
import { useEffect } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Aside } from './_layout/aside';

export default function WikiLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider className="bg-white">
      <Aside />
      {children}
    </SidebarProvider>
  );
}
