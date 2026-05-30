/**
 * base.repository.ts — Abstract Base Repository
 *
 * ARCHITECTURE NOTE:
 * Defines the standard CRUD interface all repositories must implement.
 * Concrete repositories extend this class and use prisma from database/client.ts.
 *
 * The generic type parameters:
 *   T        — The entity type returned (e.g., Application)
 *   CreateIn — The type for create operations
 *   UpdateIn — The type for update operations
 *
 * Usage:
 *   class ApplicationRepository extends BaseRepository<Application, ...> {
 *     async findById(id: string) { return prisma.application.findUnique(...) }
 *     ...
 *   }
 *
 * @see docs/database/DATABASE.md
 * @see docs/adr/ADR-002-repository-pattern.md
 */

export interface PaginationOptions {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderDir?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export abstract class BaseRepository<T, CreateInput, UpdateInput> {
  /**
   * Find a single record by its ID.
   * Returns null if not found (never throws NotFoundError — that's the use case's job).
   */
  abstract findById(id: string): Promise<T | null>;

  /**
   * Find multiple records with optional pagination, sorting, and filtering.
   */
  abstract findMany(options?: PaginationOptions): Promise<PaginatedResult<T>>;

  /**
   * Create a new record.
   */
  abstract create(data: CreateInput): Promise<T>;

  /**
   * Update an existing record by ID.
   */
  abstract update(id: string, data: UpdateInput): Promise<T>;

  /**
   * Hard-delete a record by ID.
   * Use softDelete() for user-facing data (if implemented).
   */
  abstract delete(id: string): Promise<void>;

  /**
   * Helper: compute pagination offset from page + limit.
   */
  protected computeOffset(page = 1, limit = 20): number {
    return (Math.max(1, page) - 1) * limit;
  }

  /**
   * Helper: build PaginatedResult meta from raw count + options.
   */
  protected buildMeta(
    total: number,
    options: PaginationOptions
  ): PaginatedResult<T>['meta'] {
    const page = options.page ?? 1;
    const limit = options.limit ?? 20;
    return {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }
}
