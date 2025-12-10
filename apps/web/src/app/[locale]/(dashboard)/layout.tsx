import type { ReactNode } from 'react';
import { SidebarWrapper } from '@/components/dashboard/sidebar';
import { cn } from '@/lib/utils';
import { RootClientProvider } from '@/provider/query-client';
import { UserProvider } from '@/provider/user-context';
import * as api from '@/services/user';
import 'antd/dist/antd.css';
import 'antd/dist/reset.css';

export default async function RootLayout({ children }: { children: ReactNode }) {
  const res = await api.currentUser();
  return (
    <RootClientProvider>
      <UserProvider user={res.user}>
        <div
          className={cn(
            'rounded-md flex flex-col md:flex-row bg-gray-100 dark:bg-neutral-800 w-full flex-1 border-neutral-200 dark:border-neutral-700 overflow-hidden',
            'h-screen',
            'w-screen',
          )}
        >
          <SidebarWrapper />
          {children}
        </div>
      </UserProvider>
    </RootClientProvider>
  );
}
