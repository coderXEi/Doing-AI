import type { ReactNode } from 'react';
import { RootClientProvider } from '@/provider/query-client';
import AntdProvider from '@/provider/antd';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <RootClientProvider>
      <AntdProvider>{children}</AntdProvider>
    </RootClientProvider>
  );
}
