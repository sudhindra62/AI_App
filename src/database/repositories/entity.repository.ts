/**
 * entity.repository.ts — EntityRepository
 *
 * ARCHITECTURE NOTE:
 * Manages GeneratedEntity records. All queries are application-scoped
 * (applicationId is always required). Soft-delete is enforced.
 *
 * After any create/update/delete of entities, the caller MUST call
 * applicationRepository.incrementVersion() to signal schema change.
 *
 * @see docs/database/DATABASE_ARCHITECTURE.md
 */

import { Prisma, type GeneratedEntity } from '@prisma/client';
import { prisma } from '@/database/client';
import {
  BaseRepository,
  type PaginationOptions,
  type PaginatedResult,
} from './base.repository';

// ── Input Types ────────────────────────────────────────────────────────────────

export type CreateEntityInput = {
  applicationId: string;
  name: string;
  pluralName: string;
  slug: string;
  description?: string;
  icon?: string;
  color?: string;
  displayField?: string;
  permissions?: Record<string, string[]>;
  hasTimestamps?: boolean;
  hasSoftDelete?: boolean;
};

export type UpdateEntityInput = {
  name?: string;
  pluralName?: string;
  description?: string;
  icon?: string;
  color?: string;
  displayField?: string;
  orderIndex?: number;
  isReadOnly?: boolean;
  hasSoftDelete?: boolean;
  permissions?: Record<string, string[]>;
  listConfig?: Record<string, unknown>;
  formConfig?: Record<string, unknown>;
};

// ── Repository ────────────────────────────────────────────────────────────────

export class EntityRepository extends BaseRepository<
  GeneratedEntity,
  CreateEntityInput,
  UpdateEntityInput
> {
  /**
   * Find a non-deleted entity by ID.
   */
  async findById(id: string): Promise<GeneratedEntity | null> {
    return prisma.generatedEntity.findFirst({
      where: { id, deletedAt: null },
    });
  }

  /**
   * Find a non-deleted entity by slug within an application.
   */
  async findBySlug(applicationId: string, slug: string): Promise<GeneratedEntity | null> {
    return prisma.generatedEntity.findFirst({
      where: { applicationId, slug, deletedAt: null },
    });
  }

  /**
   * Find entity with all its fields (for the Rendering Engine).
   */
  async findByIdWithFields(id: string): Promise<(GeneratedEntity & { fields: any[] }) | null> {
    return prisma.generatedEntity.findFirst({
      where: { id, deletedAt: null },
      include: {
        fields: {
          orderBy: { orderIndex: 'asc' },
        },
      },
    }) as any;
  }

  /**
   * Find all entities for an application, ordered by display index.
   */
  async findMany(options: PaginationOptions = {}): Promise<PaginatedResult<GeneratedEntity>> {
    const { page = 1, limit = 50, orderBy = 'orderIndex', orderDir = 'asc' } = options;
    const skip = this.computeOffset(page, limit);
    const where: Prisma.GeneratedEntityWhereInput = { deletedAt: null };

    const [data, total] = await Promise.all([
      prisma.generatedEntity.findMany({ where, orderBy: { [orderBy]: orderDir }, skip, take: limit }),
      prisma.generatedEntity.count({ where }),
    ]);

    return { data, meta: this.buildMeta(total, options) };
  }

  /**
   * List all active entities for an application (primary UI query).
   */
  async findAllForApplication(applicationId: string): Promise<GeneratedEntity[]> {
    return prisma.generatedEntity.findMany({
      where: { applicationId, deletedAt: null },
      orderBy: { orderIndex: 'asc' },
      include: {
        fields: {
          orderBy: { orderIndex: 'asc' },
        },
        _count: { select: { fields: true } },
      },
    }) as any;
  }

  /**
   * Create a new entity definition.
   */
  async create(data: CreateEntityInput): Promise<GeneratedEntity> {
    // Get next order index
    const lastEntity = await prisma.generatedEntity.findFirst({
      where: { applicationId: data.applicationId, deletedAt: null },
      orderBy: { orderIndex: 'desc' },
    });

    return prisma.generatedEntity.create({
      data: {
        ...data,
        orderIndex: (lastEntity?.orderIndex ?? -1) + 1,
        permissions: (data.permissions ?? {}) as any,
      },
    });
  }

  /**
   * Update an entity definition.
   */
  async update(id: string, data: UpdateEntityInput): Promise<GeneratedEntity> {
    return prisma.generatedEntity.update({
      where: { id },
      data: data as any,
    });
  }

  /**
   * Hard-delete an entity and all its fields.
   */
  async delete(id: string): Promise<void> {
    await prisma.generatedEntity.delete({ where: { id } });
  }

  /**
   * Soft-delete an entity.
   */
  async softDelete(id: string): Promise<GeneratedEntity> {
    return prisma.generatedEntity.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  /**
   * Reorder entities by updating orderIndex for each.
   * entityOrders: [{ id: string, orderIndex: number }]
   */
  async reorder(entityOrders: Array<{ id: string; orderIndex: number }>): Promise<void> {
    await prisma.$transaction(
      entityOrders.map(({ id, orderIndex }) =>
        prisma.generatedEntity.update({ where: { id }, data: { orderIndex } })
      )
    );
  }

  /**
   * Update the denormalized record count for an entity.
   */
  async updateRecordCount(id: string, count: number): Promise<void> {
    await prisma.generatedEntity.update({ where: { id }, data: { recordCount: count } });
  }

  /**
   * Count active entities in an application.
   */
  async countForApplication(applicationId: string): Promise<number> {
    return prisma.generatedEntity.count({
      where: { applicationId, deletedAt: null },
    });
  }
}

// Singleton export
export const entityRepository = new EntityRepository();
