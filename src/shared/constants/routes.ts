/**
 * routes.ts — Type-Safe Route Constants
 *
 * ARCHITECTURE NOTE:
 * All internal navigation paths are defined here as constants.
 * Import from this file instead of writing raw strings like '/dashboard/apps'.
 * This prevents typos and makes refactoring paths trivial.
 *
 * Usage:
 *   import { ROUTES } from '@/shared/constants/routes';
 *   router.push(ROUTES.DASHBOARD);
 *   router.push(ROUTES.DASHBOARD.HOME);
 *   redirect(ROUTES.AUTH.LOGIN);
 */

export const ROUTES = {
  // ── Public ──────────────────────────────────────────────────────
  HOME: '/',

  // ── Auth ──────────────────────────────────────────────────────────
  AUTH: {
    LOGIN: '/login',
    REGISTER: '/register',
    FORGOT_PASSWORD: '/forgot-password',
    ERROR: '/error',
  },

  // ── Dashboard ────────────────────────────────────────────────────
  DASHBOARD: {
    HOME: '/dashboard',
    SETTINGS: '/settings',
    PROFILE: '/settings/profile',
    IMPORT: '/import',
  },

  // ── Applications ────────────────────────────────────────────────
  APPS: {
    LIST: '/apps',
    NEW: '/apps/new',
    DETAIL: (appId: string) => `/apps/${appId}`,
    SETTINGS: (appId: string) => `/apps/${appId}/settings`,
    ENTITIES: (appId: string) => `/apps/${appId}/entities`,
    ENTITY: (appId: string, entitySlug: string) => `/apps/${appId}/${entitySlug}`,
    ENTITY_NEW: (appId: string, entitySlug: string) => `/apps/${appId}/${entitySlug}/new`,
    ENTITY_RECORD: (appId: string, entitySlug: string, recordId: string) =>
      `/apps/${appId}/${entitySlug}/${recordId}`,
  },

  // ── Admin ─────────────────────────────────────────────────────────
  ADMIN: {
    HOME: '/admin',
    USERS: '/admin/users',
    SETTINGS: '/admin/settings',
    AUDIT: '/admin/audit',
  },

  // ── API ──────────────────────────────────────────────────────────
  API: {
    HEALTH: '/api/health',
    APPLICATIONS: '/api/applications',
    APPLICATION: (appId: string) => `/api/applications/${appId}`,
    ENTITIES: (appId: string) => `/api/applications/${appId}/entities`,
    ENTITY: (appId: string, entityId: string) =>
      `/api/applications/${appId}/entities/${entityId}`,
    IMPORT: '/api/import',
    IMPORT_JOB: (jobId: string) => `/api/import/${jobId}`,
    NOTIFICATIONS: '/api/notifications',
    NOTIFICATION_READ: (id: string) => `/api/notifications/${id}/read`,
    PUSH_SUBSCRIBE: '/api/notifications/subscribe',
  },
} as const;
