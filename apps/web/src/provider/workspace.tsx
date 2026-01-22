'use client';

import type { ReactNode } from 'react';
import { createContext, useContext } from 'react';
import { StyleProvider, legacyLogicalPropertiesTransformer } from '@ant-design/cssinjs';
import { ConfigProvider } from 'antd';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import defaultTheme from '@/theme/default';

import { createAuthClient } from 'better-auth/client';

export const authClient = createAuthClient({
  baseURL: `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_API_URL_PREFIX}/auth`,
});

export const { signIn, signOut, signUp, useSession } = authClient;

interface User {
  id: string;
  userId: number;
  userName: string;
  nickName: string;
  email: string;
  avatar: string;
}
const UserContext = createContext<User | null>(null);

export function WorkspaceProvider({ user, children }: { user: User; children: ReactNode }) {
  console.log('🚀 ~ log  ~:user', user);

  return (
    <UserContext.Provider value={user}>
      <AntdRegistry>
        <StyleProvider hashPriority="high" transformers={[legacyLogicalPropertiesTransformer]}>
          <ConfigProvider
            theme={{
              // zeroRuntime: true,
              ...defaultTheme,
            }}
          >
            {children}
          </ConfigProvider>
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
