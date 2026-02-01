'use client';

import { useMemo } from 'react';
import type { ReactNode } from 'react';
import { StyleProvider, createCache } from '@ant-design/cssinjs';
import { ConfigProvider } from 'antd';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { useTheme } from 'next-themes';
import themes from '@/themes/index';

export default function AntdProvider({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  const config = themes[theme || 'light'];

  const cache = useMemo(() => createCache(), []);

  return (
    <AntdRegistry>
      <StyleProvider cache={cache}>
        <ConfigProvider {...config}>{children}</ConfigProvider>
      </StyleProvider>
    </AntdRegistry>
  );
}
