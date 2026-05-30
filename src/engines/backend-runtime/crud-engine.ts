/**
 * crud-engine.ts — Core Data Operations
 *
 * Performs CRUD operations on the GeneratedRecord EAV model,
 * enforcing user scoping, metadata validation, and audit logging.
 */

import { prisma } from '@/database/client';
import { APIError } from './error-engine';
import { buildDynamicSchema } from './validation-engine';
import { AuditAction } from '@prisma/client';

/**
 * Retrieves the entity metadata and ensures the current user owns the application.
 */
async function getEntityContext(appId: string, entitySlug: string, userId: string) {
  const application = await prisma.generatedApplication.findUnique({
    where: { id: appId },
    include: {
      entities: {
        where: { slug: entitySlug, deletedAt: null },
        include: { fields: true },
      },
    },
  });

  if (!application) {
    throw new APIError(404, 'Application not found');
  }

  if (application.userId !== userId) {
    throw new APIError(403, 'Forbidden: You do not have access to this application');
  }

  const entity = application.entities[0];
  if (!entity) {
    throw new APIError(404, `Entity '${entitySlug}' not found in application`);
  }

  return { application, entity };
}

/**
 * Audit Log Helper
 */
async function logAction(userId: string, action: AuditAction, resourceType: string, resourceId: string, metadata?: any) {
  await prisma.auditLog.create({
    data: {
      userId,
      action,
      resourceType,
      resourceId,
      ipAddress: '0.0.0.0', // Normally extracted from request headers in api-factory
      userAgent: 'Backend Runtime Engine',
      metadata,
    } as any,
  });
}

export const CRUDEngine = {
  /**
   * Retrieves a paginated list of records for a specific entity.
   */
  async list(appId: string, entitySlug: string, userId: string, skip = 0, take = 50) {
    const { entity } = await getEntityContext(appId, entitySlug, userId);

    const records = await prisma.generatedRecord.findMany({
      where: { entityId: entity.id },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });

    const total = await prisma.generatedRecord.count({
      where: { entityId: entity.id },
    });

    return {
      data: records.map(r => ({ id: r.id, ...r.data as any, createdAt: r.createdAt, updatedAt: r.updatedAt })),
      meta: { total, skip, take },
    };
  },

  /**
   * Retrieves a single record by ID.
   */
  async read(appId: string, entitySlug: string, recordId: string, userId: string) {
    const { entity } = await getEntityContext(appId, entitySlug, userId);

    const record = await prisma.generatedRecord.findUnique({
      where: { id: recordId },
    });

    if (!record || record.entityId !== entity.id) {
      throw new APIError(404, 'Record not found');
    }

    return { id: record.id, ...record.data as any, createdAt: record.createdAt, updatedAt: record.updatedAt };
  },

  /**
   * Creates a new record, validating against the entity's dynamic schema.
   */
  async create(appId: string, entitySlug: string, payload: any, userId: string) {
    const { entity } = await getEntityContext(appId, entitySlug, userId);

    // Dynamic Validation
    const schema = buildDynamicSchema(entity.fields, false);
    const validatedData = schema.parse(payload); // Throws ZodError on failure

    const record = await prisma.$transaction(async (tx) => {
      const created = await tx.generatedRecord.create({
        data: {
          entityId: entity.id,
          createdBy: userId,
          data: validatedData,
        },
      });

      // Update the denormalized count on the entity
      await tx.generatedEntity.update({
        where: { id: entity.id },
        data: { recordCount: { increment: 1 } },
      });

      return created;
    });

    // Audit Logging
    await logAction(userId, 'CREATE', entity.name, record.id, { createdData: validatedData });

    return { id: record.id, ...record.data as any, createdAt: record.createdAt };
  },

  /**
   * Updates an existing record, applying partial validation.
   */
  async update(appId: string, entitySlug: string, recordId: string, payload: any, userId: string) {
    const { entity } = await getEntityContext(appId, entitySlug, userId);

    // Verify ownership
    const existing = await prisma.generatedRecord.findUnique({
      where: { id: recordId },
    });
    if (!existing || existing.entityId !== entity.id) {
      throw new APIError(404, 'Record not found');
    }

    // Dynamic Validation (isUpdate = true)
    const schema = buildDynamicSchema(entity.fields, true);
    const validatedData = schema.parse(payload);

    // Merge existing data with new payload
    const mergedData = { ...(existing.data as object), ...validatedData };

    const record = await prisma.generatedRecord.update({
      where: { id: recordId },
      data: { data: mergedData },
    });

    // Audit Logging
    await logAction(userId, 'UPDATE', entity.name, record.id, { changes: validatedData });

    return { id: record.id, ...record.data as any, updatedAt: record.updatedAt };
  },

  /**
   * Deletes a record permanently.
   */
  async delete(appId: string, entitySlug: string, recordId: string, userId: string) {
    const { entity } = await getEntityContext(appId, entitySlug, userId);

    const existing = await prisma.generatedRecord.findUnique({
      where: { id: recordId },
    });
    if (!existing || existing.entityId !== entity.id) {
      throw new APIError(404, 'Record not found');
    }

    await prisma.$transaction(async (tx) => {
      await tx.generatedRecord.delete({
        where: { id: recordId },
      });

      await tx.generatedEntity.update({
        where: { id: entity.id },
        data: { recordCount: { decrement: 1 } },
      });
    });

    // Audit Logging
    await logAction(userId, 'DELETE', entity.name, recordId, { deletedData: existing.data });

    return { success: true };
  }
};
