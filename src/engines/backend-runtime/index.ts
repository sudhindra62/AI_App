/**
 * index.ts — Backend Runtime Engine Public API
 */

export { createCollectionApiHandler, createRecordApiHandler } from './api-factory';
export { CRUDEngine } from './crud-engine';
export { buildDynamicSchema } from './validation-engine';
export { handleApiError, APIError } from './error-engine';
export { applyRateLimit } from './rate-limiter';
