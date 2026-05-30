/**
 * import-job.repository.ts — ImportJobRepository
 *
 * @see docs/modules/MODULES.md#csv-import-module
 */

import { Prisma, type CSVImportJob } from '@prisma/client';
import { prisma } from '@/database/client';
import {
  BaseRepository,
  type PaginationOptions,
  type PaginatedResult,
} from './base.repository';

export type CreateImportJobInput = {
  userId: string;
  applicationId: string;
  entitySlug: string;
  entityName: string;
  fileName: string;
  fileSize: number;
  columnMapping?: Record<string, string>;
  skipDuplicates?: boolean;
  updateExisting?: boolean;
  chunkSize?: number;
};

export type UpdateImportJobInput = {
  status?: 'PENDING' | 'VALIDATING' | 'PROCESSING' | 'COMPLETED' | 'FAILED_PARTIAL' | 'FAILED' | 'CANCELLED';
  totalRows?: number;
  processedRows?: number;
  successRows?: number;
  errorRows?: number;
  skippedRows?: number;
  errorLog?: unknown;
  startedAt?: Date;
  completedAt?: Date;
  durationMs?: number;
  filePath?: string | null;
  cancelledBy?: string;
  cancelledAt?: Date;
};

export class ImportJobRepository extends BaseRepository<
  CSVImportJob,
  CreateImportJobInput,
  UpdateImportJobInput
> {
  async findById(id: string): Promise<CSVImportJob | null> {
    return prisma.cSVImportJob.findUnique({ where: { id } });
  }

  async findByIdForUser(id: string, userId: string): Promise<CSVImportJob | null> {
    return prisma.cSVImportJob.findFirst({ where: { id, userId } });
  }

  async findMany(options: PaginationOptions = {}): Promise<PaginatedResult<CSVImportJob>> {
    const { page = 1, limit = 20, orderDir = 'desc' } = options;
    const skip = this.computeOffset(page, limit);
    const where: Prisma.CSVImportJobWhereInput = {};

    const [data, total] = await Promise.all([
      prisma.cSVImportJob.findMany({ where, orderBy: { createdAt: orderDir }, skip, take: limit }),
      prisma.cSVImportJob.count({ where }),
    ]);

    return { data, meta: this.buildMeta(total, options) };
  }

  async findManyForUser(
    userId: string,
    options: PaginationOptions = {}
  ): Promise<PaginatedResult<CSVImportJob>> {
    const { page = 1, limit = 20 } = options;
    const skip = this.computeOffset(page, limit);
    const where: Prisma.CSVImportJobWhereInput = { userId };

    const [data, total] = await Promise.all([
      prisma.cSVImportJob.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take: limit }),
      prisma.cSVImportJob.count({ where }),
    ]);

    return { data, meta: this.buildMeta(total, options) };
  }

  async create(data: CreateImportJobInput): Promise<CSVImportJob> {
    return prisma.cSVImportJob.create({
      data: {
        ...data,
        columnMapping: (data.columnMapping ?? {}) as any,
      },
    });
  }

  async update(id: string, data: UpdateImportJobInput): Promise<CSVImportJob> {
    return prisma.cSVImportJob.update({
      where: { id },
      data: {
        ...data,
        errorLog: data.errorLog as any,
      },
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.cSVImportJob.delete({ where: { id } });
  }

  /** Atomically increment processedRows (called after each batch) */
  async incrementProcessed(id: string, batchSize: number, successCount: number, errorCount: number): Promise<CSVImportJob> {
    return prisma.cSVImportJob.update({
      where: { id },
      data: {
        processedRows: { increment: batchSize },
        successRows: { increment: successCount },
        errorRows: { increment: errorCount },
      },
    });
  }

  /** Find jobs that are stuck in PROCESSING status (for recovery) */
  async findStuckJobs(olderThanMinutes = 30): Promise<CSVImportJob[]> {
    const cutoff = new Date(Date.now() - olderThanMinutes * 60 * 1000);
    return prisma.cSVImportJob.findMany({
      where: {
        status: 'PROCESSING',
        startedAt: { lt: cutoff },
      },
    });
  }
}

export const importJobRepository = new ImportJobRepository();
