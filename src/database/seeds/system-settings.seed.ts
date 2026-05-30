/**
 * system-settings.seed.ts — SystemSettings Seed
 *
 * Seeds all default platform configuration values.
 * IDEMPOTENT: Uses upsert — safe to re-run.
 */

import { type PrismaClient } from '@prisma/client';

export async function seedSystemSettings(prisma: PrismaClient): Promise<void> {
  const settings = [
    // ── Platform ──────────────────────────────────────────────────
    {
      key: 'platform.name',
      value: 'AppForge AI',
      description: 'The display name of the platform',
      category: 'platform',
      dataType: 'string',
      isPublic: true,
    },
    {
      key: 'platform.tagline',
      value: 'Build apps from metadata, not code',
      description: 'Platform tagline shown on landing page',
      category: 'platform',
      dataType: 'string',
      isPublic: true,
    },
    {
      key: 'platform.version',
      value: '1.0.0',
      description: 'Current platform version',
      category: 'platform',
      dataType: 'string',
      isPublic: true,
    },
    {
      key: 'platform.maintenanceMode',
      value: false,
      description: 'When true, all requests return a maintenance page',
      category: 'platform',
      dataType: 'boolean',
      isPublic: true,
    },
    // ── Security ──────────────────────────────────────────────────
    {
      key: 'security.maxLoginAttempts',
      value: 5,
      description: 'Number of failed logins before account lockout',
      category: 'security',
      dataType: 'number',
      isPublic: false,
    },
    {
      key: 'security.lockoutDurationMinutes',
      value: 15,
      description: 'Duration of account lockout after max failed attempts',
      category: 'security',
      dataType: 'number',
      isPublic: false,
    },
    {
      key: 'security.sessionDurationHours',
      value: 24,
      description: 'Default session duration in hours',
      category: 'security',
      dataType: 'number',
      isPublic: false,
    },
    {
      key: 'security.allowRegistration',
      value: true,
      description: 'Whether new user registration is open',
      category: 'security',
      dataType: 'boolean',
      isPublic: true,
    },
    // ── Limits ────────────────────────────────────────────────────
    {
      key: 'limits.maxApplicationsPerUser',
      value: 10,
      description: 'Maximum number of applications a USER can create',
      category: 'limits',
      dataType: 'number',
      isPublic: false,
    },
    {
      key: 'limits.maxEntitiesPerApplication',
      value: 50,
      description: 'Maximum entity definitions per application',
      category: 'limits',
      dataType: 'number',
      isPublic: false,
    },
    {
      key: 'limits.maxFieldsPerEntity',
      value: 100,
      description: 'Maximum fields per entity',
      category: 'limits',
      dataType: 'number',
      isPublic: false,
    },
    {
      key: 'limits.maxCSVRowsPerImport',
      value: 10000,
      description: 'Maximum rows allowed per CSV import job',
      category: 'limits',
      dataType: 'number',
      isPublic: false,
    },
    {
      key: 'limits.maxCSVFileSizeMB',
      value: 10,
      description: 'Maximum CSV file size in megabytes',
      category: 'limits',
      dataType: 'number',
      isPublic: false,
    },
    // ── Email ─────────────────────────────────────────────────────
    {
      key: 'email.fromName',
      value: 'AppForge AI',
      description: 'Display name used in outgoing emails',
      category: 'email',
      dataType: 'string',
      isPublic: false,
    },
    {
      key: 'email.supportAddress',
      value: 'support@appforge.ai',
      description: 'Support email address shown to users',
      category: 'email',
      dataType: 'string',
      isPublic: true,
    },
    // ── Features ──────────────────────────────────────────────────
    {
      key: 'features.csvImportEnabled',
      value: true,
      description: 'Whether CSV import module is globally enabled',
      category: 'features',
      dataType: 'boolean',
      isPublic: false,
    },
    {
      key: 'features.pwaEnabled',
      value: true,
      description: 'Whether PWA features are globally enabled',
      category: 'features',
      dataType: 'boolean',
      isPublic: false,
    },
    {
      key: 'features.pushNotificationsEnabled',
      value: true,
      description: 'Whether Web Push notifications are globally enabled',
      category: 'features',
      dataType: 'boolean',
      isPublic: false,
    },
    // ── Retention ─────────────────────────────────────────────────
    {
      key: 'retention.softDeletedUserDays',
      value: 30,
      description: 'Days before a soft-deleted user is hard-deleted',
      category: 'retention',
      dataType: 'number',
      isPublic: false,
    },
    {
      key: 'retention.importJobDays',
      value: 90,
      description: 'Days to retain completed/failed import job records',
      category: 'retention',
      dataType: 'number',
      isPublic: false,
    },
    {
      key: 'retention.auditLogDays',
      value: 365,
      description: 'Days to retain audit log records',
      category: 'retention',
      dataType: 'number',
      isPublic: false,
    },
    {
      key: 'retention.notificationDays',
      value: 90,
      description: 'Days to retain notification records',
      category: 'retention',
      dataType: 'number',
      isPublic: false,
    },
  ];

  for (const setting of settings) {
    await (prisma as any).systemSettings.upsert({
      where: { key: setting.key },
      update: {},           // Don't overwrite existing customizations
      create: setting as any,
    });
  }
}
