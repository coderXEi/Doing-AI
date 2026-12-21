import type { ReactNode } from 'react';
import { Aside } from './_layout/aside';
import { RootClientProvider } from '@/provider/query-client';
import { WorkspaceProvider } from '@/provider/workspace';
import { WorkspaceChromeProvider } from '@/provider/workspace-chrome';
import { cn } from '@/lib/utils';
import * as api from '@/services/user';
import 'antd/dist/antd.css';

export default async function RootLayout({ children }: { children: ReactNode }) {
  const res: any = await api.currentUser();
  return (
    <RootClientProvider>
      <WorkspaceProvider user={res.data.user}>
        <WorkspaceChromeProvider>
          <div
            className={cn(
              'rounded-md flex flex-col md:flex-row bg-white dark:bg-neutral-900 w-full flex-1 border-neutral-200 dark:border-neutral-700 overflow-hidden',
              'h-screen',
              'w-screen',
            )}
          >
            <Aside />
            {children}
          </div>
        </WorkspaceChromeProvider>
      </WorkspaceProvider>
    </RootClientProvider>
  );
}
