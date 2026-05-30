/**
 * usePermissions.ts — Role-Based Access Control Hook
 *
 * Derives all app permissions from the current user's role.
 * Use this hook anywhere you need conditional rendering based on role.
 *
 * Usage:
 *   const { canManageUsers, canAccessAdmin } = usePermissions();
 *   if (!canAccessAdmin) return <Unauthorized />;
 *
 * Design note: Permissions are computed on the client from the JWT role.
 * Critical permissions MUST also be enforced server-side (middleware + use cases).
 */
'use client';

import { useAuth } from './useAuth';
import type { AppPermissions, UserRole } from '../types/auth.types';
import { ROLE_HIERARCHY } from '../types/auth.types';

/**
 * Check if a role meets or exceeds the required minimum role.
 */
function hasMinRole(userRole: UserRole | undefined, minRole: UserRole): boolean {
  if (!userRole) return false;
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[minRole];
}

export interface UsePermissionsReturn extends AppPermissions {
  /** Current user role */
  role: UserRole | undefined;
  /** Check if user has a specific minimum role */
  hasRole: (minRole: UserRole) => boolean;
  /** True if user is an ADMIN or SUPER_ADMIN */
  isAdmin: boolean;
  /** True if user is specifically SUPER_ADMIN */
  isSuperAdmin: boolean;
}

export function usePermissions(): UsePermissionsReturn {
  const { user } = useAuth();
  const role = user?.role;

  const isAdmin = hasMinRole(role, 'ADMIN');
  const isSuperAdmin = role === 'SUPER_ADMIN';

  return {
    role,
    isAdmin,
    isSuperAdmin,
    hasRole: (minRole: UserRole) => hasMinRole(role, minRole),

    // Computed permissions
    canManageUsers: isAdmin,
    canManageAllApps: isAdmin,
    canAccessAdmin: isAdmin,
    canCreateApps: !!user?.isActive,
    canImportCSV: !!user?.isActive,
    canExportData: !!user?.isActive,
    canManageSystemSettings: isSuperAdmin,
  };
}
