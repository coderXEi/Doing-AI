'use client';

import type { ReactNode } from 'react';
import { createContext, useContext } from 'react';
import AntdProvider from '@/provider/antd';
import { jwtClient } from 'better-auth/client/plugins';

import { createAuthClient } from 'better-auth/client';

const BASE_URL =
  typeof window !== 'undefined' ? `${window.location.origin}` : process.env.NEXT_PUBLIC_API_URL;

export const authClient = createAuthClient({
  baseURL: `${BASE_URL}${process.env.NEXT_PUBLIC_API_URL_PREFIX}/auth`,
  plugins: [jwtClient()],
});

export const { signIn, signOut, signUp, useSession } = authClient;

interface User {
  id: string;
  userId: string;
  userName: string;
  nickName: string;
  email: string;
  avatar: string;
}
const UserContext = createContext<User | null>(null);

export function WorkspaceProvider({ user, children }: { user: User; children: ReactNode }) {
  return (
    <UserContext.Provider value={user}>
      <AntdProvider>{children}</AntdProvider>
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
