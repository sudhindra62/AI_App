/**
 * audit-log.repository.ts — AuditLogRepository
 *
 * ARCHITECTURE NOTE:
 * Write-optimized repository for the AuditLog model.
 * Audit logs are IMMUTABLE — no update() or delete() methods are exposed.
 *
 * The log() method is designed to be called fire-and-forget:
 *   await auditLogRepository.log({ ... })
 * It never throws (errors are swallowed + console.error'd) to prevent
 * audit failures from breaking the primary operation.
 *
 * @see docs/database/DATABASE_ARCHITECTURE.md
 */

import { Prisma, type AuditLog } from '@prisma/client';
import { prisma } from '@/database/client';
import {
  BaseRepository,
  type PaginationOptions,
  type PaginatedResult,
} from './base.repository';

// ── Input Types ────────────────────────────────────────────────────────────────

export type AuditAction =
  | 'CREATE' | 'UPDATE' | 'DELETE' | 'RESTORE'
  | 'LOGIN' | 'LOGOUT'
  | 'EXPORT' | 'IMPORT'
  | 'PUBLISH' | 'ARCHIVE';

export type LogInput = {
  userId?: string;
  userEmail?: string;
  userRole?: string;
  action: AuditAction;
  resourceType: string;
  resourceId: string;
  resourceName?: string;
  oldValue?: Record<string, unknown>;
  newValue?: Record<string, unknown>;
  changedFields?: Record<string, { old: unknown; new: unknown }>;
  ipAddress?: string;
  userAgent?: string;
  requestId?: string;
  metadata?: Record<string, unknown>;
  success?: boolean;
  errorCode?: string;
};

export type AuditLogFilter = {
  userId?: string;
  action?: AuditAction;
  resourceType?: string;
  resourceId?: string;
  success?: boolean;
  fromDate?: Date;
  toDate?: Date;
};

// ── Repository ────────────────────────────────────────────────────────────────

export class AuditLogRepository extends BaseRepository<AuditLog, LogInput, never> {

  /**
   * Find an audit log entry by ID.
   */
  async findById(id: string): Promise<AuditLog | null> {
    return prisma.auditLog.findUnique({ where: { id } });
  }

  /**
   * List audit logs with filters and pagination.
   */
  async findMany(
    options: PaginationOptions & { filter?: AuditLogFilter } = {}
  ): Promise<PaginatedResult<AuditLog>> {
    const { page = 1, limit = 50, orderBy = 'createdAt', orderDir = 'desc', filter = {} } = options;
    const skip = this.computeOffset(page, limit);

    const where: Prisma.AuditLogWhereInput = {
      ...(filter.userId && { userId: filter.userId }),
      ...(filter.action && { action: filter.action }),
      ...(filter.resourceType && { resourceType: filter.resourceType }),
      ...(filter.resourceId && { resourceId: filter.resourceId }),
      ...(filter.success !== undefined && { success: filter.success }),
      ...(filter.fromDate || filter.toDate
        ? {
            createdAt: {
              ...(filter.fromDate && { gte: filter.fromDate }),
              ...(filter.toDate && { lte: filter.toDate }),
            },
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { [orderBy]: orderDir },
        skip,
        take: limit,
      }),
      prisma.auditLog.count({ where }),
    ]);

    return { data, meta: this.buildMeta(total, options) };
  }

  /**
   * Create an audit log entry.
   * This is the raw create — use log() for fire-and-forget behavior.
   */
  async create(data: LogInput): Promise<AuditLog> {
    return prisma.auditLog.create({
      data: {
        ...data,
        success: data.success ?? true,
        oldValue: data.oldValue as any,
        newValue: data.newValue as any,
        changedFields: data.changedFields as any,
        metadata: data.metadata as any,
      },
    });
  }

  /**
   * AuditLog records are IMMUTABLE — update() is not allowed.
   */
  async update(_id: string, _data: never): Promise<AuditLog> {
    throw new Error('AuditLog records are immutable and cannot be updated.');
  }

  /**
   * AuditLog records are IMMUTABLE — delete() is not allowed through the app.
   * Hard deletion happens only via scheduled data retention jobs.
   */
  async delete(_id: string): Promise<void> {
    throw new Error('AuditLog records cannot be deleted through the application. Use scheduled retention jobs.');
  }

  // ── High-Level API ────────────────────────────────────────────────

  /**
   * Fire-and-forget audit logging. Never throws — audit failures are non-fatal.
   * Use this in API routes and use cases.
   */
  async log(input: LogInput): Promise<void> {
    try {
      await this.create(input);
    } catch (error) {
      // Audit failures must NEVER break the primary operation
      console.error('[AuditLog] Failed to write audit log:', error);
    }
  }

  /**
   * Get all audit events for a specific record (for record history UI).
   */
  async findForResource(
    resourceType: string,
    resourceId: string,
    options: PaginationOptions = {}
  ): Promise<PaginatedResult<AuditLog>> {
    return this.findMany({ ...options, filter: { resourceType, resourceId } });
  }

  /**
   * Get recent activity for a user (for user activity feed).
   */
  async findRecentForUser(userId: string, limit = 20): Promise<AuditLog[]> {
    return prisma.auditLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  /**
   * Count failed actions (for security monitoring dashboard).
   */
  async countFailedActions(fromDate?: Date): Promise<number> {
    return prisma.auditLog.count({
      where: {
        success: false,
        ...(fromDate && { createdAt: { gte: fromDate } }),
      },
    });
  }
}

// Singleton export
export const auditLogRepository = new AuditLogRepository();
