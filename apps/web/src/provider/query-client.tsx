"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClientDefault = new QueryClient();

interface Props {
  children: React.ReactNode;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3, // Automatically retry failed requests up to 3 times
      staleTime: 5 * 60 * 1000 // Cache remains fresh for 5 minutes
    }
  }
});

export function RootClientProvider({ children }: Props) {
  return (
    <QueryClientProvider client={queryClientDefault}>{children}</QueryClientProvider>
  );
}
