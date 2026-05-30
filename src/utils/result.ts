/**
 * result.ts — Result<T, E> Pattern
 *
 * ARCHITECTURE NOTE:
 * All use cases return Result<T, AppError> instead of throwing exceptions.
 *
 * Benefits:
 * - Explicit error handling — callers MUST handle the error case
 * - No silent failures — no uncaught exceptions in business logic
 * - Type-safe — TypeScript narrows type after isOk() / isErr() check
 *
 * Usage:
 *   // In a use case:
 *   return Ok(application);
 *   return Err(new NotFoundError('Application not found'));
 *
 *   // In a caller:
 *   const result = await createApplication(data);
 *   if (!result.ok) {
 *     return { error: result.error.message };
 *   }
 *   return { data: result.value };
 *
 * @see docs/adr/ADR-002-repository-pattern.md
 */

export type Result<T, E = Error> = Ok<T> | Err<E>;

export type Ok<T> = {
  readonly ok: true;
  readonly value: T;
};

export type Err<E> = {
  readonly ok: false;
  readonly error: E;
};

/**
 * Wraps a successful value in a Result.
 */
export function Ok<T>(value: T): Ok<T> {
  return { ok: true, value };
}

/**
 * Wraps an error in a Result.
 */
export function Err<E>(error: E): Err<E> {
  return { ok: false, error };
}

/**
 * Type guard: checks if a Result is Ok.
 */
export function isOk<T, E>(result: Result<T, E>): result is Ok<T> {
  return result.ok === true;
}

/**
 * Type guard: checks if a Result is Err.
 */
export function isErr<T, E>(result: Result<T, E>): result is Err<E> {
  return result.ok === false;
}
