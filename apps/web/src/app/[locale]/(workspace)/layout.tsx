import type { ReactNode } from 'react';
import { SidebarAnt } from '@/components/dashboard/sidebar';
import { cn } from '@/lib/utils';
import { RootClientProvider } from '@/provider/query-client';
import { WorkspaceProvider } from '@/provider/workspace';
import * as api from '@/services/user';
import 'antd/dist/antd.css';
// import 'antd/dist/reset.css';

export default async function RootLayout({ children }: { children: ReactNode }) {
  const res: any = await api.currentUser();
  return (
    <RootClientProvider>
      <WorkspaceProvider user={res.data.user}>
        <div
          className={cn(
            'rounded-md flex flex-col md:flex-row bg-white dark:bg-neutral-800 w-full flex-1 border-neutral-200 dark:border-neutral-700 overflow-hidden',
            'h-screen',
            'w-screen',
          )}
        >
          <SidebarAnt />
          {children}
        </div>
      </WorkspaceProvider>
    </RootClientProvider>
  );
}
