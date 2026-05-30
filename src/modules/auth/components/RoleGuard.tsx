/**
 * RoleGuard.tsx — Server Component: Role-Based Access Guard
 *
 * Renders children only if the current user has the required minimum role.
 * Shows fallback UI (or redirects) for unauthorized users.
 *
 * Usage:
 *   // Render admin UI only for admins:
 *   <RoleGuard requiredRole="ADMIN">
 *     <AdminPanel />
 *   </RoleGuard>
 *
 *   // Redirect non-admins to unauthorized page:
 *   <RoleGuard requiredRole="ADMIN" redirect="/unauthorized">
 *     <AdminDashboard />
 *   </RoleGuard>
 */

import { redirect } from 'next/navigation';
import { auth } from '@/modules/auth/auth';
import { ROLE_HIERARCHY } from '../types/auth.types';
import type { UserRole } from '../types/auth.types';

interface RoleGuardProps {
  children: React.ReactNode;
  /** Minimum role required to see children */
  requiredRole: UserRole;
  /** If provided, redirect to this URL when access is denied */
  redirectTo?: string;
  /** Custom UI shown when access is denied (and redirectTo is not set) */
  fallback?: React.ReactNode;
}

export async function RoleGuard({
  children,
  requiredRole,
  redirectTo,
  fallback = <AccessDenied />,
}: RoleGuardProps) {
  const session = await auth();

  if (!session?.user) {
    if (redirectTo) redirect(redirectTo);
    return <>{fallback}</>;
  }

  const userRoleLevel = ROLE_HIERARCHY[session.user.role as UserRole] ?? 0;
  const requiredRoleLevel = ROLE_HIERARCHY[requiredRole];

  if (userRoleLevel < requiredRoleLevel) {
    if (redirectTo) redirect(redirectTo);
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

/**
 * Default "access denied" UI shown by RoleGuard when fallback is not provided.
 */
function AccessDenied() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8">
      <div className="text-5xl mb-4">🔒</div>
      <h2 className="text-xl font-semibold text-white mb-2">Access Restricted</h2>
      <p className="text-gray-400 max-w-sm">
        You don&apos;t have permission to view this content.
        Contact your administrator if you believe this is an error.
      </p>
    </div>
  );
}
