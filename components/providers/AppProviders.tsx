'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { Toaster } from 'sonner';
import { LevelUpModal } from '@/components/gamification/LevelUpModal';
import { ShrutiSplash } from '@/components/shared/ShrutiSplash';

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ShrutiSplash />
      {children}
      <LevelUpModal />
      <Toaster richColors position="top-center" />
    </QueryClientProvider>
  );
}
