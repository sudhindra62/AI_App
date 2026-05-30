/**
 * auth.types.ts — Complete Auth Module Type Definitions
 *
 * ARCHITECTURE NOTE:
 * All TypeScript types for the Auth Module live here.
 * Import from this file (never from next-auth directly) to keep the module
 * self-contained and easy to swap auth libraries in the future.
 *
 * @see src/modules/auth/README.md
 */

import type { DefaultSession } from 'next-auth';

// ─── Re-export core types ─────────────────────────────────────────────────────

export type { Session, User } from 'next-auth';

// ─── Roles ────────────────────────────────────────────────────────────────────

/** Platform role — mirrors the Prisma Role enum */
export type UserRole = 'USER' | 'ADMIN' | 'SUPER_ADMIN';

/** Role hierarchy for permission comparisons */
export const ROLE_HIERARCHY: Record<UserRole, number> = {
  USER: 1,
  ADMIN: 2,
  SUPER_ADMIN: 3,
} as const;

// ─── Extended Session User ────────────────────────────────────────────────────

/**
 * The augmented user object available in session.user.
 * Extends NextAuth's default which only has name, email, image.
 */
export interface AuthUser {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
  role: UserRole;
  isActive: boolean;
  emailVerified?: Date | null;
}

/**
 * The augmented session object.
 * session.user always has the full AuthUser shape after augmentation.
 */
export interface AuthSession extends DefaultSession {
  user: AuthUser;
  /** Token version for logout-everywhere invalidation */
  tokenVersion?: number;
}

// ─── JWT Token ────────────────────────────────────────────────────────────────

/**
 * The JWT token payload (stored in the HTTP-only cookie).
 * Extended beyond NextAuth's default to include role and security fields.
 */
export interface AuthToken {
  sub: string;          // User ID
  email: string;
  name?: string | null;
  image?: string | null;
  role: UserRole;
  isActive: boolean;
  /** ISO timestamp: token is invalid if issued before this date */
  sessionValidSince?: string;
  iat: number;          // Issued At (Unix timestamp)
  exp: number;          // Expiry (Unix timestamp)
}

// ─── Server Action Response Types ─────────────────────────────────────────────

/** Standard result for all auth Server Actions */
export type AuthActionResult<T = void> =
  | { success: true; data: T; message?: string; fieldErrors?: Record<string, string[]> }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

// ─── Form Input Types (Zod-inferred, re-exported here for convenience) ────────

export interface LoginInput {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface ProfileUpdateInput {
  name?: string;
  image?: string;
  bio?: string;
  currentPassword?: string;
  newPassword?: string;
  confirmNewPassword?: string;
}

// ─── RBAC ────────────────────────────────────────────────────────────────────

/** A permission check — returns true if the user has access */
export type PermissionCheck = (user: AuthUser) => boolean;

/** Named permissions used throughout the app */
export interface AppPermissions {
  canManageUsers: boolean;
  canManageAllApps: boolean;
  canAccessAdmin: boolean;
  canCreateApps: boolean;
  canImportCSV: boolean;
  canExportData: boolean;
  canManageSystemSettings: boolean;
}

// ─── Auth Provider Types ──────────────────────────────────────────────────────

export type AuthProvider = 'google' | 'github' | 'credentials';

export interface OAuthCallbackError {
  error: string;
  provider?: AuthProvider;
}
