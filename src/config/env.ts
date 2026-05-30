/**
 * env.ts — Type-Safe Environment Variable Accessor
 *
 * ARCHITECTURE NOTE:
 * This module is the SINGLE place where process.env is accessed.
 * All other files import from here — never from process.env directly.
 *
 * Validation happens at module load time (app startup).
 * If a required variable is missing, the app fails immediately with
 * a clear, descriptive error — no silent undefined surprises.
 *
 * @see docs/config/CONFIGURATION.md
 */

import { z } from 'zod';

// ── Server-Side Variables (never exposed to browser) ─────────────
const serverSchema = z.object({
  DATABASE_URL: z.string().url('DATABASE_URL must be a valid PostgreSQL URL'),
  NEXTAUTH_SECRET: z
    .string()
    .min(32, 'NEXTAUTH_SECRET must be at least 32 characters'),
  NEXTAUTH_URL: z.string().url('NEXTAUTH_URL must be a valid URL'),

  // OAuth (optional)
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GITHUB_ID: z.string().optional(),
  GITHUB_SECRET: z.string().optional(),

  // AI (optional)
  OPENAI_API_KEY: z.string().optional(),
  GOOGLE_AI_API_KEY: z.string().optional(),

  // Email (optional)
  RESEND_API_KEY: z.string().optional(),
  FROM_EMAIL: z.string().email().optional(),

  // Storage (optional)
  BLOB_READ_WRITE_TOKEN: z.string().optional(),

  // Push Notifications (optional)
  VAPID_PUBLIC_KEY: z.string().optional(),
  VAPID_PRIVATE_KEY: z.string().optional(),
  VAPID_SUBJECT: z.string().optional(),

  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
});

// ── Client-Side Variables (prefixed with NEXT_PUBLIC_) ────────────
const clientSchema = z.object({
  NEXT_PUBLIC_FEATURE_CSV_IMPORT: z.string().optional(),
  NEXT_PUBLIC_FEATURE_I18N: z.string().optional(),
  NEXT_PUBLIC_FEATURE_PWA: z.string().optional(),
  NEXT_PUBLIC_FEATURE_NOTIFICATIONS: z.string().optional(),
});

// ── Parse & Validate ──────────────────────────────────────────────
// Server env is only validated on the server (process.env)
// On the client, only NEXT_PUBLIC_ vars are available

function getServerEnv() {
  const parsed = serverSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error(
      '❌ Invalid server environment variables:',
      parsed.error.flatten().fieldErrors
    );
    throw new Error('Invalid server environment variables. Check your .env.local file.');
  }
  return parsed.data;
}

function getClientEnv() {
  const parsed = clientSchema.safeParse({
    NEXT_PUBLIC_FEATURE_CSV_IMPORT: process.env.NEXT_PUBLIC_FEATURE_CSV_IMPORT,
    NEXT_PUBLIC_FEATURE_I18N: process.env.NEXT_PUBLIC_FEATURE_I18N,
    NEXT_PUBLIC_FEATURE_PWA: process.env.NEXT_PUBLIC_FEATURE_PWA,
    NEXT_PUBLIC_FEATURE_NOTIFICATIONS:
      process.env.NEXT_PUBLIC_FEATURE_NOTIFICATIONS,
  });
  if (!parsed.success) {
    throw new Error('Invalid client environment variables.');
  }
  return parsed.data;
}

// Only validate server env on server
export const serverEnv =
  typeof window === 'undefined' ? getServerEnv() : ({} as ReturnType<typeof getServerEnv>);

export const clientEnv = getClientEnv();

// Combined export for server-side code
export const env = serverEnv;
