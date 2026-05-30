/**
 * field.repository.ts — FieldRepository
 *
 * ARCHITECTURE NOTE:
 * Manages GeneratedField records within a GeneratedEntity.
 * Fields have NO soft delete — removal is permanent (schema migration behavior).
 * Field order is managed by orderIndex, updated atomically via transactions.
 *
 * @see docs/database/DATABASE_ARCHITECTURE.md
 */

import { type GeneratedField } from '@prisma/client';
import { prisma } from '@/database/client';
import {
  BaseRepository,
  type PaginationOptions,
  type PaginatedResult,
} from './base.repository';

// ── Input Types ────────────────────────────────────────────────────────────────

export type FieldType =
  | 'TEXT' | 'TEXTAREA' | 'RICH_TEXT' | 'EMAIL' | 'URL' | 'PHONE'
  | 'NUMBER' | 'DECIMAL' | 'CURRENCY' | 'PERCENTAGE'
  | 'BOOLEAN' | 'DATE' | 'DATETIME' | 'TIME'
  | 'SELECT' | 'MULTI_SELECT' | 'RELATION'
  | 'FILE' | 'IMAGE' | 'JSON' | 'COLOR' | 'RATING' | 'FORMULA';

export type CreateFieldInput = {
  entityId: string;
  name: string;
  label: string;
  type: FieldType;
  isRequired?: boolean;
  isUnique?: boolean;
  isReadOnly?: boolean;
  defaultValue?: unknown;
  options?: Array<{ label: string; value: string; color?: string }>;
  validation?: Record<string, unknown>;
  relatedEntityId?: string;
  relationType?: string;
  placeholder?: string;
  helpText?: string;
  isSearchable?: boolean;
  isSortable?: boolean;
  isFilterable?: boolean;
  isHiddenInList?: boolean;
  isHiddenInForm?: boolean;
  metadata?: Record<string, unknown>;
};

export type UpdateFieldInput = Partial<Omit<CreateFieldInput, 'entityId' | 'name'>>;

// ── Repository ────────────────────────────────────────────────────────────────

export class FieldRepository extends BaseRepository<
  GeneratedField,
  CreateFieldInput,
  UpdateFieldInput
> {
  /**
   * Find a single field by ID.
   */
  async findById(id: string): Promise<GeneratedField | null> {
    return prisma.generatedField.findUnique({ where: { id } });
  }

  /**
   * Find a field by entity + name (unique constraint).
   */
  async findByName(entityId: string, name: string): Promise<GeneratedField | null> {
    return prisma.generatedField.findUnique({
      where: { entityId_name: { entityId, name } },
    });
  }

  /**
   * List all fields for an entity, ordered by orderIndex.
   */
  async findMany(_options: PaginationOptions = {}): Promise<PaginatedResult<GeneratedField>> {
    throw new Error('Use findAllForEntity() instead');
  }

  /**
   * Get all fields for an entity in display order.
   */
  async findAllForEntity(entityId: string): Promise<GeneratedField[]> {
    return prisma.generatedField.findMany({
      where: { entityId },
      orderBy: { orderIndex: 'asc' },
    });
  }

  /**
   * Create a new field, auto-assigning orderIndex as last position.
   */
  async create(data: CreateFieldInput): Promise<GeneratedField> {
    const lastField = await prisma.generatedField.findFirst({
      where: { entityId: data.entityId },
      orderBy: { orderIndex: 'desc' },
    });

    return prisma.generatedField.create({
      data: {
        ...data,
        orderIndex: (lastField?.orderIndex ?? -1) + 1,
        defaultValue: data.defaultValue !== undefined
          ? (data.defaultValue as any)
          : undefined,
        options: data.options as any,
        validation: data.validation as any,
        metadata: data.metadata as any,
      } as any,
    });
  }

  /**
   * Update field properties.
   */
  async update(id: string, data: UpdateFieldInput): Promise<GeneratedField> {
    return prisma.generatedField.update({
      where: { id },
      data: data as any,
    });
  }

  /**
   * Hard-delete a field. This is permanent — no soft delete.
   */
  async delete(id: string): Promise<void> {
    await prisma.generatedField.delete({ where: { id } });
  }

  /**
   * Reorder fields within an entity atomically.
   */
  async reorder(fieldOrders: Array<{ id: string; orderIndex: number }>): Promise<void> {
    await prisma.$transaction(
      fieldOrders.map(({ id, orderIndex }) =>
        prisma.generatedField.update({ where: { id }, data: { orderIndex } })
      )
    );
  }

  /**
   * Count fields in an entity.
   */
  async countForEntity(entityId: string): Promise<number> {
    return prisma.generatedField.count({ where: { entityId } });
  }

  /**
   * Get all RELATION-type fields that reference a specific entity.
   * Used to prevent deletion of an entity that is referenced by other entities.
   */
  async findRelationsToEntity(relatedEntityId: string): Promise<GeneratedField[]> {
    return prisma.generatedField.findMany({
      where: { relatedEntityId, type: 'RELATION' },
    });
  }
}

// Singleton export
export const fieldRepository = new FieldRepository();
