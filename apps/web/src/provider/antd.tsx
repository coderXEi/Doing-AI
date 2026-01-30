'use client';

import type { ReactNode } from 'react';
import { ConfigProvider } from 'antd';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { useTheme } from 'next-themes';
import themes from '@/themes/index';

export default function AntdProvider({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  const config = themes[theme || 'light'];

  return (
    <AntdRegistry>
      <ConfigProvider {...config}>{children}</ConfigProvider>
    </AntdRegistry>
  );
}
