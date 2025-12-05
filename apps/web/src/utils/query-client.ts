import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3, // Automatically retry failed requests up to 3 times
      staleTime: 5 * 60 * 1000, // Cache remains fresh for 5 minutes
    },
  },
});
