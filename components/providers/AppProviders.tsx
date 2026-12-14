'use client';

import 'react-toastify/dist/ReactToastify.css';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { ToastContainer } from 'react-toastify';
import { Toaster } from 'sonner';
import { LevelUpModal } from '@/components/gamification/LevelUpModal';
import { ShrutiSplash } from '@/components/shared/ShrutiSplash';
import { useUIStore } from '@/store/uiStore';

export function AppProviders({ children }: { children: React.ReactNode }) {
  const { theme } = useUIStore();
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
      <ToastContainer
        position="top-center"
        autoClose={2600}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme={theme === 'dark' ? 'dark' : 'light'}
        toastClassName="!rounded-2xl !border !border-[var(--color-border)] !shadow-[var(--shadow-raised)] !font-sans !text-sm"
      />
      <Toaster richColors position="bottom-right" />
    </QueryClientProvider>
  );
}
