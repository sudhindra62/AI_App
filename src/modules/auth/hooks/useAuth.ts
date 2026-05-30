/**
 * useAuth.ts — Primary Auth State Hook
 *
 * Provides the current user session, loading state, and auth status.
 * Wraps NextAuth's useSession with app-specific typing and helpers.
 *
 * Usage:
 *   const { user, isLoading, isAuthenticated } = useAuth();
 *   if (!isAuthenticated) redirect('/login');
 *
 * @see src/modules/auth/types/auth.types.ts
 */
'use client';

import { useSession } from 'next-auth/react';
import type { AuthUser } from '../types/auth.types';

export interface UseAuthReturn {
  /** Typed user object from the session */
  user: AuthUser | null;
  /** True while session is being loaded */
  isLoading: boolean;
  /** True if the user is authenticated */
  isAuthenticated: boolean;
  /** True if the session check is complete (regardless of auth state) */
  isSettled: boolean;
  /** Raw NextAuth update function — use to refresh session after profile update */
  update: ReturnType<typeof useSession>['update'];
}

export function useAuth(): UseAuthReturn {
  const { data: session, status, update } = useSession();

  return {
    user: session?.user as AuthUser | null,
    isLoading: status === 'loading',
    isAuthenticated: status === 'authenticated',
    isSettled: status !== 'loading',
    update,
  };
}
