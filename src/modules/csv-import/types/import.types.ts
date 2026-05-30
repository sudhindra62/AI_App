/**
 * import.types.ts — CSV Import Module Types
 */

import { ImportStatus } from '@prisma/client';
import { EngineField } from '@/engines/rendering-engine';

export type { ImportStatus } from '@prisma/client';

export interface CSVColumnMapping {
  csvHeader: string;
  entityFieldId: string | null; // null means "Ignore this column"
}

export interface CSVRowError {
  rowIndex: number;
  field: string;
  value: any;
  error: string;
}

export interface ImportWizardState {
  file: File | null;
  csvHeaders: string[];
  csvPreviewData: any[][]; // First 10 rows for preview
  mappings: Record<string, string | null>; // csvHeader -> field.name
  jobId: string | null;
  
  // Progress state
  totalRows: number;
  processedRows: number;
  successRows: number;
  errorRows: number;
  status: ImportStatus;
  errors: CSVRowError[];
}

export interface ImportJobResult {
  success: boolean;
  jobId?: string;
  error?: string;
}

export interface ChunkPayload {
  jobId: string;
  rows: Record<string, any>[]; // The mapped data objects ready for validation
  startIndex: number;
}

export interface ChunkResult {
  success: boolean;
  successCount: number;
  errors: CSVRowError[];
}
