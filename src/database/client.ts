/**
 * client.ts — Prisma Client Singleton
 *
 * ARCHITECTURE NOTE:
 * In Next.js development, hot-reloading can create multiple Prisma Client
 * instances, exhausting the database connection pool.
 * This module uses the global object to preserve a single instance across
 * hot reloads in development.
 *
 * In production, a fresh singleton is created at cold start.
 *
 * IMPORTANT: Only Repository classes should import this file.
 * No use case, service, or component may import PrismaClient directly.
 *
 * @see docs/database/DATABASE.md
 * @see docs/adr/ADR-002-repository-pattern.md
 */

import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['query', 'error', 'warn']
        : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
