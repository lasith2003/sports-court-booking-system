// ================================================================
// CourtHub — useRequireAuth Hook
// Redirects unauthenticated users to /login?next=<currentPath>
// ================================================================

'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import type { StoredUser } from '@/lib/auth';

interface UseRequireAuthReturn {
  user: StoredUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

/**
 * Use inside any Client Component that requires authentication.
 * Will redirect to /login?next=<currentPath> if not logged in.
 */
export function useRequireAuth(): UseRequireAuthReturn {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [isLoading, isAuthenticated, router, pathname]);

  return { user, isLoading, isAuthenticated };
}
