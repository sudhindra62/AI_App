/**
 * logout.action.ts — Server Actions: Logout + Logout Everywhere
 */
'use server';

import { signOut } from '@/modules/auth/auth';
import { auth } from '@/modules/auth/auth';
import { revokeAllSessions } from '../services/session.service';
import { ROUTES } from '@/shared/constants/routes';
import type { AuthActionResult } from '../types/auth.types';

/**
 * Standard logout — signs out from the current browser session.
 * Clears the HTTP-only auth cookie.
 */
export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: ROUTES.AUTH.LOGIN });
}

/**
 * Logout Everywhere — revokes all sessions across all browsers/devices.
 *
 * Mechanism:
 *   1. Bumps user.updatedAt in the database
 *   2. Signs out from current browser
 *   3. On next request in any other browser, JWT callback sees stale token → rejects
 *   4. All other browsers are forced to re-login
 */
export async function logoutEverywhereAction(): Promise<AuthActionResult> {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: 'Not authenticated.' };
  }

  try {
    // 1. Revoke all sessions (bumps updatedAt — invalidates all existing JWTs)
    await revokeAllSessions(session.user.id);

    // 2. Sign out current browser
    await signOut({ redirectTo: ROUTES.AUTH.LOGIN });

    return { success: true, data: undefined };
  } catch (error) {
    if (error instanceof Error && error.message === 'NEXT_REDIRECT') throw error;
    return { success: false, error: 'Failed to revoke sessions.' };
  }
}
