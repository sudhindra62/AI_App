'use server';

/**
 * import.actions.ts — Server Actions for CSV Import Module
 */

import { auth } from '@/modules/auth/auth';
import { ImportJobService } from '../services/import-job.service';
import { ChunkPayload } from '../types/import.types';

/**
 * Initializes a new CSV Import Job.
 */
export async function createImportJobAction(
  applicationId: string, 
  entitySlug: string, 
  fileName: string, 
  totalRows: number, 
  mapping: Record<string, string | null>
) {
  const session = await auth();
  if (!session?.user?.id) throw new Error('Unauthorized');

  try {
    const jobId = await ImportJobService.createJob(session.user.id, applicationId, entitySlug, fileName, totalRows, mapping);
    return { success: true, jobId };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to create job' };
  }
}

/**
 * Processes a single chunk of mapped rows.
 */
export async function processChunkAction(payload: ChunkPayload) {
  const session = await auth();
  if (!session?.user?.id) throw new Error('Unauthorized');

  try {
    const result = await ImportJobService.processChunk(session.user.id, payload);
    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to process chunk' };
  }
}

/**
 * Finalizes the import job status.
 */
export async function finalizeJobAction(jobId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error('Unauthorized');

  try {
    const status = await ImportJobService.finalizeJob(session.user.id, jobId);
    return { success: true, status };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to finalize job' };
  }
}
