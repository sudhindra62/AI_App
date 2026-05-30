/**
 * index.ts — Auth Module Public API
 *
 * ARCHITECTURE NOTE:
 * This file defines the public interface of the Auth Module.
 * Other parts of the application should import from here whenever possible,
 * rather than deep-linking into the module's internal files.
 */

// ── Components ─────────────────────────────────────────────────────────────
export { SessionGuard, requireAuth, redirectIfAuthenticated } from './components/SessionGuard';
export { RoleGuard } from './components/RoleGuard';
export { AuthProvider } from './components/AuthProvider';
export { UserProfileForm } from './components/UserProfileForm';

// ── Hooks ──────────────────────────────────────────────────────────────────
export { useAuth } from './hooks/useAuth';
export { usePermissions } from './hooks/usePermissions';

// ── Server Actions ─────────────────────────────────────────────────────────
export { logoutAction, logoutEverywhereAction } from './actions/logout.action';

// ── Auth Config ────────────────────────────────────────────────────────────
export { auth, signIn, signOut } from './auth';

// ── Types ──────────────────────────────────────────────────────────────────
export type { AuthUser, AuthSession, UserRole, AppPermissions } from './types/auth.types';
export { ROLE_HIERARCHY } from './types/auth.types';
