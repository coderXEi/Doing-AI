'use client';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Aside } from './_layout/aside';

export default function WikiLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider className="bg-white dark:bg-neutral-950">
      <Aside />
      {children}
    </SidebarProvider>
  );
}
