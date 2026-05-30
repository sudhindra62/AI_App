/**
 * SessionGuard.tsx — Server Component: Authentication Gate
 *
 * Protects a subtree by checking the NextAuth session server-side.
 * Redirects to /login if user is not authenticated.
 *
 * Usage (in a layout.tsx or page.tsx):
 *   <SessionGuard>
 *     <DashboardLayout>{children}</DashboardLayout>
 *   </SessionGuard>
 *
 * Why server-side? Prevents flash of unauthenticated content.
 * Middleware also protects routes, but SessionGuard is a second layer
 * for nested layouts that need auth context.
 */

import { redirect } from 'next/navigation';
import { auth } from '@/modules/auth/auth';
import { ROUTES } from '@/shared/constants/routes';
import type { AuthUser } from '../types/auth.types';

interface SessionGuardProps {
  children: React.ReactNode;
  /** Optional: redirect URL if not authenticated (default: /login) */
  redirectTo?: string;
}

export async function SessionGuard({
  children,
  redirectTo = ROUTES.AUTH.LOGIN,
}: SessionGuardProps) {
  const session = await auth();

  if (!session?.user) {
    redirect(redirectTo);
  }

  if (!session.user.isActive) {
    redirect(`${ROUTES.AUTH.ERROR}?error=AccountSuspended`);
  }

  return <>{children}</>;
}

/**
 * Helper: Get the current user server-side.
 * Throws if not authenticated (use within SessionGuard).
 */
export async function requireAuth(): Promise<AuthUser> {
  const session = await auth();

  if (!session?.user) {
    redirect(ROUTES.AUTH.LOGIN);
  }

  return session.user as AuthUser;
}

/**
 * Helper: Redirect if user IS authenticated (for login/register pages).
 * Use in auth page layouts to avoid showing login to logged-in users.
 */
export async function redirectIfAuthenticated(
  redirectTo = ROUTES.DASHBOARD.HOME
): Promise<void> {
  const session = await auth();
  if (session?.user) redirect(redirectTo);
}
