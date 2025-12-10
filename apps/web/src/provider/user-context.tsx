'use client';

import type { ReactNode } from 'react';
import { createContext, useContext } from 'react';
import { StyleProvider, legacyLogicalPropertiesTransformer } from '@ant-design/cssinjs';
import { ConfigProvider } from 'antd';
import { AntdRegistry } from '@ant-design/nextjs-registry';

interface User {
  id: string;
  userName: string;
  // 其他字段
}

const UserContext = createContext<User | null>(null);

export function UserProvider({ user, children }: { user: User; children: ReactNode }) {
  return (
    <UserContext.Provider value={user}>
      <AntdRegistry>
        <StyleProvider hashPriority="high" transformers={[legacyLogicalPropertiesTransformer]}>
          <ConfigProvider theme={{ zeroRuntime: true }}>{children}</ConfigProvider>
        </StyleProvider>
      </AntdRegistry>
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    // throw new Error("useUser must be used within a UserProvider")
    return {} as any;
  }
  return context;
}
