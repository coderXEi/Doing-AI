'use client';

import type { ReactNode } from 'react';
import {
  StyleProvider,
  createCache,
  legacyLogicalPropertiesTransformer,
} from '@ant-design/cssinjs';
import { ConfigProvider } from 'antd';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { useTheme } from 'next-themes';
import themes from '@/themes/index';
import 'antd/dist/antd.css';

const cache = createCache();

export default function AntdProvider({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  const config = themes[theme || 'light'];

  return (
    <AntdRegistry>
      <StyleProvider
        cache={cache}
        key={theme}
        hashPriority="high"
        transformers={[legacyLogicalPropertiesTransformer]}
      >
        <ConfigProvider {...config}>{children}</ConfigProvider>
      </StyleProvider>
    </AntdRegistry>
  );
}
