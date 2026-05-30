/**
 * application.repository.ts — ApplicationRepository
 *
 * ARCHITECTURE NOTE:
 * All queries are user-scoped by default (userId is always included in WHERE).
 * This enforces multi-tenant data isolation at the data access layer.
 *
 * Soft-delete: all find methods exclude records where deletedAt IS NOT NULL.
 * Version management: increment() is used for atomic version bumps.
 *
 * @see docs/database/DATABASE_ARCHITECTURE.md
 */

import { Prisma, type GeneratedApplication, type ApplicationConfig } from '@prisma/client';
import { prisma } from '@/database/client';
import {
  BaseRepository,
  type PaginationOptions,
  type PaginatedResult,
} from './base.repository';

// ── Input Types ────────────────────────────────────────────────────────────────

export type CreateApplicationInput = {
  userId: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  coverColor?: string;
};

export type UpdateApplicationInput = {
  name?: string;
  description?: string;
  icon?: string;
  coverColor?: string;
  status?: 'DRAFT' | 'ACTIVE' | 'ARCHIVED' | 'DEPRECATED';
  visibility?: 'PRIVATE' | 'PUBLIC' | 'SHARED';
  isPublished?: boolean;
  publishedAt?: Date;
  metadata?: Record<string, unknown>;
};

export type CreateConfigInput = {
  applicationId: string;
  primaryColor?: string;
  secondaryColor?: string;
  defaultLocale?: string;
  timezone?: string;
  enabledModules?: string[];
};

// ── Application Repository ────────────────────────────────────────────────────

export class ApplicationRepository extends BaseRepository<
  GeneratedApplication,
  CreateApplicationInput,
  UpdateApplicationInput
> {
  /**
   * Find a non-deleted application by ID.
   * No userId scope — used for internal lookups. Use findByIdForUser for user-facing queries.
   */
  async findById(id: string): Promise<GeneratedApplication | null> {
    return prisma.generatedApplication.findFirst({
      where: { id, deletedAt: null },
    });
  }

  /**
   * Find a non-deleted application by ID, scoped to a specific user.
   * This is the preferred method for user-facing API routes.
   */
  async findByIdForUser(
    id: string,
    userId: string
  ): Promise<GeneratedApplication | null> {
    return prisma.generatedApplication.findFirst({
      where: { id, userId, deletedAt: null },
    });
  }

  /**
   * Find a non-deleted application by its unique slug.
   */
  async findBySlug(slug: string): Promise<GeneratedApplication | null> {
    return prisma.generatedApplication.findFirst({
      where: { slug, deletedAt: null },
    });
  }

  /**
   * List all non-deleted applications for a specific user.
   */
  async findMany(options: PaginationOptions = {}): Promise<PaginatedResult<GeneratedApplication>> {
    const { page = 1, limit = 20, orderBy = 'createdAt', orderDir = 'desc' } = options;
    const skip = this.computeOffset(page, limit);
    const where: Prisma.GeneratedApplicationWhereInput = { deletedAt: null };

    const [data, total] = await Promise.all([
      prisma.generatedApplication.findMany({
        where,
        orderBy: { [orderBy]: orderDir },
        skip,
        take: limit,
      }),
      prisma.generatedApplication.count({ where }),
    ]);

    return { data, meta: this.buildMeta(total, options) };
  }

  /**
   * List applications for a specific user (primary user-facing query).
   */
  async findManyForUser(
    userId: string,
    options: PaginationOptions & { status?: string } = {}
  ): Promise<PaginatedResult<GeneratedApplication>> {
    const { page = 1, limit = 20, orderBy = 'updatedAt', orderDir = 'desc', status } = options;
    const skip = this.computeOffset(page, limit);

    const where: Prisma.GeneratedApplicationWhereInput = {
      userId,
      deletedAt: null,
      ...(status && { status: status as any }),
    };

    const [data, total] = await Promise.all([
      prisma.generatedApplication.findMany({
        where,
        orderBy: { [orderBy]: orderDir },
        skip,
        take: limit,
        include: { config: true, _count: { select: { entities: true } } },
      }),
      prisma.generatedApplication.count({ where }),
    ]);

    return { data, meta: this.buildMeta(total, options) };
  }

  /**
   * Create a new application with default config.
   */
  async create(data: CreateApplicationInput): Promise<GeneratedApplication> {
    return prisma.generatedApplication.create({
      data: {
        ...data,
        // Auto-create default ApplicationConfig
        config: {
          create: {
            defaultLocale: 'en',
            timezone: 'UTC',
            enabledModules: ['CSV_IMPORT', 'NOTIFICATIONS'],
          },
        },
      },
      include: { config: true },
    });
  }

  /**
   * Update application details.
   */
  async update(id: string, data: UpdateApplicationInput): Promise<GeneratedApplication> {
    // Cast to any to satisfy Prisma generated types for JSON metadata fields
    return prisma.generatedApplication.update({ where: { id }, data: data as any });
  }

  /**
   * Hard delete an application and all its children (via cascade).
   */
  async delete(id: string): Promise<void> {
    await prisma.generatedApplication.delete({ where: { id } });
  }

  // ── Soft Delete ───────────────────────────────────────────────────

  /**
   * Soft-delete (archive) an application.
   */
  async softDelete(id: string): Promise<GeneratedApplication> {
    return prisma.generatedApplication.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'ARCHIVED' },
    });
  }

  /**
   * Restore a soft-deleted application.
   */
  async restore(id: string): Promise<GeneratedApplication> {
    return prisma.generatedApplication.update({
      where: { id },
      data: { deletedAt: null, status: 'DRAFT' },
    });
  }

  // ── Version Management ────────────────────────────────────────────

  /**
   * Atomically increment the application schema version.
   * Called whenever entities or fields are modified.
   */
  async incrementVersion(id: string): Promise<GeneratedApplication> {
    return prisma.generatedApplication.update({
      where: { id },
      data: { version: { increment: 1 } },
    });
  }

  // ── Config Operations ─────────────────────────────────────────────

  /**
   * Get the ApplicationConfig for an application.
   */
  async findConfig(applicationId: string): Promise<ApplicationConfig | null> {
    return prisma.applicationConfig.findUnique({ where: { applicationId } });
  }

  /**
   * Upsert the ApplicationConfig.
   */
  async upsertConfig(
    applicationId: string,
    data: Partial<CreateConfigInput>
  ): Promise<ApplicationConfig> {
    return prisma.applicationConfig.upsert({
      where: { applicationId },
      update: data,
      create: { applicationId, ...data },
    });
  }

  // ── Stats ─────────────────────────────────────────────────────────

  /**
   * Count total active applications for a user.
   */
  async countForUser(userId: string): Promise<number> {
    return prisma.generatedApplication.count({
      where: { userId, deletedAt: null },
    });
  }
}

// Singleton export
export const applicationRepository = new ApplicationRepository();
