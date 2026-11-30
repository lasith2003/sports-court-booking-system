// ================================================================
// CourtHub — useRequireRole Hook
// Extends useRequireAuth to also enforce a specific Role.
// Accepts a single Role or an array of allowed Roles.
// Redirects to '/' if authenticated but wrong role.
// ================================================================

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import type { Role } from '@/types';

interface UseRequireRoleResult {
  isLoading: boolean;
  isAuthorized: boolean;
}

/**
 * @param allowedRoles  A single Role string or an array of Role strings.
 *                      The user must have one of the listed roles.
 */
export function useRequireRole(allowedRoles: Role | Role[]): UseRequireRoleResult {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      // Not logged in → go to login
      const next = encodeURIComponent(window.location.pathname + window.location.search);
      router.replace(`/login?next=${next}`);
      return;
    }

    if (!roles.includes(user.role as Role)) {
      // Logged in but wrong role → go home
      router.replace('/');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, user, router]);

  const isAuthorized = !isLoading && !!user && roles.includes(user.role as Role);

  return { isLoading: isLoading || !isAuthorized, isAuthorized };
}
