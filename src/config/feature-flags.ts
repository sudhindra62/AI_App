/**
 * feature-flags.ts — Feature Flag Configuration
 *
 * ARCHITECTURE NOTE:
 * Feature flags are the single toggle point for all optional modules.
 * Flags are read from NEXT_PUBLIC_FEATURE_* environment variables.
 *
 * NEXT_PUBLIC_ prefix makes flags available on the client side.
 * Server-only flags (if any) should NOT use NEXT_PUBLIC_ prefix.
 *
 * Usage:
 *   import { featureFlags } from '@/config/feature-flags';
 *   if (featureFlags.CSV_IMPORT) { ... }
 *
 * Each IAppModule.isEnabled() reads from this object.
 *
 * @see docs/config/CONFIGURATION.md
 * @see src/shared/interfaces/module.interface.ts
 */

function flag(envVar: string | undefined, defaultValue = true): boolean {
  if (envVar === undefined) return defaultValue;
  return envVar.toLowerCase() !== 'false';
}

export const featureFlags = {
  /** CSV Import Module — bulk data ingestion via CSV upload */
  CSV_IMPORT: flag(process.env.NEXT_PUBLIC_FEATURE_CSV_IMPORT),

  /** i18n Module — internationalization and locale support */
  I18N: flag(process.env.NEXT_PUBLIC_FEATURE_I18N),

  /** PWA Module — Progressive Web App, service worker, offline support */
  PWA: flag(process.env.NEXT_PUBLIC_FEATURE_PWA),

  /** Notification Module — in-app and push notifications */
  NOTIFICATIONS: flag(process.env.NEXT_PUBLIC_FEATURE_NOTIFICATIONS),
} as const;

export type FeatureFlag = keyof typeof featureFlags;
