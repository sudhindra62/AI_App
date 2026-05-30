/**
 * import-job.service.ts — Backend Operations for CSV Imports
 *
 * Manages the lifecycle of a CSVImportJob in the database and executes
 * the actual row insertions via the CRUDEngine.
 */

import { prisma } from '@/database/client';
import { CRUDEngine } from '@/engines/backend-runtime';
import { APIError } from '@/engines/backend-runtime/error-engine';
import { ImportStatus } from '@prisma/client';
import { ChunkPayload, ChunkResult, CSVRowError } from '../types/import.types';

export const ImportJobService = {
  /**
   * Initializes a new Import Job in the database.
   */
  async createJob(userId: string, applicationId: string, entitySlug: string, fileName: string, totalRows: number, mapping: Record<string, string | null>) {
    const app = await prisma.generatedApplication.findFirst({
      where: { id: applicationId, userId },
      include: { entities: { where: { slug: entitySlug } } }
    });

    if (!app || app.entities.length === 0) {
      throw new APIError(404, 'Application or Entity not found');
    }

    const entity = app.entities[0];

    const job = await prisma.cSVImportJob.create({
      data: {
        userId,
        applicationId,
        entitySlug: entity.slug,
        entityName: entity.name,
        fileName,
        fileSize: 0,
        totalRows,
        columnMapping: mapping,
        status: 'PROCESSING',
        startedAt: new Date(),
      }
    });

    return job.id;
  },

  /**
   * Processes a chunk of mapped rows, validating and inserting them.
   */
  async processChunk(userId: string, payload: ChunkPayload): Promise<ChunkResult> {
    const job = await prisma.cSVImportJob.findUnique({
      where: { id: payload.jobId }
    });

    if (!job || job.userId !== userId) {
      throw new APIError(404, 'Import job not found');
    }

    if (job.status !== 'PROCESSING') {
      throw new APIError(400, `Cannot process chunk for job in status: ${job.status}`);
    }

    let successCount = 0;
    const errors: CSVRowError[] = [];

    // Process rows sequentially to avoid overwhelming the DB connection pool
    for (let i = 0; i < payload.rows.length; i++) {
      const row = payload.rows[i];
      const absoluteRowIndex = payload.startIndex + i;

      try {
        // CRUDEngine handles the dynamic Zod validation and Audit Logging
        await CRUDEngine.create(job.applicationId, job.entitySlug, row, userId);
        successCount++;
      } catch (error: any) {
        let errorMsg = error.message || 'Unknown error';
        
        // Extract Zod validation errors if present
        if (error.details && typeof error.details === 'object') {
          const firstField = Object.keys(error.details).find(k => k !== '_errors');
          if (firstField && error.details[firstField]?._errors?.length) {
            errorMsg = `${firstField}: ${error.details[firstField]._errors[0]}`;
          }
        } else if (error.error === 'ConflictError') {
          errorMsg = 'Duplicate unique value detected';
        }

        errors.push({
          rowIndex: absoluteRowIndex + 1, // 1-indexed for users (accounting for header)
          field: 'row',
          value: JSON.stringify(row).substring(0, 50),
          error: errorMsg
        });
      }
    }

    // Update job progress
    const existingErrors = (job.errorLog as any[]) || [];
    const updatedErrors = [...existingErrors, ...errors];

    await prisma.cSVImportJob.update({
      where: { id: job.id },
      data: {
        processedRows: { increment: payload.rows.length },
        successRows: { increment: successCount },
        errorRows: { increment: errors.length },
        errorLog: updatedErrors,
      }
    });

    return {
      success: true,
      successCount,
      errors
    };
  },

  /**
   * Marks a job as completed or failed based on its progress.
   */
  async finalizeJob(userId: string, jobId: string) {
    const job = await prisma.cSVImportJob.findUnique({ where: { id: jobId } });
    if (!job || job.userId !== userId) throw new APIError(404, 'Job not found');

    let finalStatus: ImportStatus = 'COMPLETED';
    if (job.errorRows === job.totalRows && job.totalRows > 0) {
      finalStatus = 'FAILED';
    } else if (job.errorRows > 0) {
      finalStatus = 'FAILED_PARTIAL';
    }

    await prisma.cSVImportJob.update({
      where: { id: jobId },
      data: {
        status: finalStatus,
        completedAt: new Date(),
        durationMs: Date.now() - (job.startedAt?.getTime() || Date.now()),
      }
    });

    return finalStatus;
  }
};
