/**
 * soft-delete.extension.ts — Prisma Client Extension for Soft Delete
 *
 * ARCHITECTURE NOTE:
 * This Prisma Client Extension adds a soft-delete layer to the client.
 * It overrides findMany, findFirst, findUnique, count, and aggregate
 * on soft-deletable models to automatically exclude deleted records.
 *
 * Models with soft-delete support (have deletedAt field):
 *   - User
 *   - GeneratedApplication
 *   - GeneratedEntity
 *   - GeneratedWorkflow
 *
 * Usage:
 *   import { extendedPrisma } from '@/database/extensions/soft-delete.extension';
 *   const apps = await extendedPrisma.generatedApplication.findMany(...);
 *   // Automatically excludes where deletedAt IS NOT NULL
 *
 * For admin/recovery queries that need to SEE deleted records:
 *   Use the raw prisma client: import { prisma } from '@/database/client';
 *   Then: prisma.generatedApplication.findMany({ where: { deletedAt: { not: null } } })
 *
 * Phase 1: Soft-delete filter is implemented at the Repository level.
 * Phase 3+: This extension can replace the manual WHERE filters in repositories.
 *
 * @see https://www.prisma.io/docs/concepts/components/prisma-client/client-extensions
 */

import { prisma } from '@/database/client';

const SOFT_DELETABLE_MODELS = [
  'user',
  'generatedApplication',
  'generatedEntity',
  'generatedWorkflow',
] as const;

/**
 * Extended Prisma client that auto-applies soft-delete WHERE filters.
 * Import this in repositories that need transparent soft-delete behavior.
 *
 * Phase 1: This is a placeholder — full extension implementation in Phase 3.
 * For now, soft-delete is handled explicitly in each repository's WHERE clause.
 */
export const extendedPrisma = prisma.$extends({
  name: 'soft-delete',
  model: {
    // The actual extension implementation will be added in Phase 3.
    // Placeholder to ensure the extension hook exists and is importable.
  },
});

/**
 * Helper: Build a soft-delete filter for any model.
 * Used in repository WHERE clauses until the extension is fully implemented.
 */
export function notDeleted() {
  return { deletedAt: null } as const;
}

/**
 * Helper: Build a filter for ONLY soft-deleted records (admin recovery).
 */
export function onlyDeleted() {
  return { deletedAt: { not: null } } as const;
}

/**
 * Helper: Include both deleted and non-deleted records (for audit dashboards).
 */
export function withDeleted() {
  return {} as const; // No filter — returns all records
}
