'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useRef, useEffect } from 'react';
import { useAuthStore } from '@/store/auth';
import { apiRefresh } from '@/lib/auth';

function AuthHydrator() {
  const { refreshToken, setAuth, setAccessToken, clearAuth } = useAuthStore();
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    if (!refreshToken) return;

    apiRefresh(refreshToken)
      .then((res) => {
        setAuth(res.user, res.accessToken, res.refreshToken);
      })
      .catch(() => {
        clearAuth();
      });
  }, [refreshToken, setAuth, setAccessToken, clearAuth]);

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const queryClient = useRef(
    new QueryClient({
      defaultOptions: {
        queries: { staleTime: 30_000, retry: 1 },
      },
    })
  ).current;

  return (
    <QueryClientProvider client={queryClient}>
      <AuthHydrator />
      {children}
    </QueryClientProvider>
  );
}
