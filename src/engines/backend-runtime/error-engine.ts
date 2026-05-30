/**
 * error-engine.ts — Standardized API Error Handling
 *
 * Ensures all dynamic APIs return a consistent JSON structure for errors.
 */

import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

export interface ApiErrorResponse {
  error: string;
  message: string;
  details?: any;
}

export class APIError extends Error {
  constructor(public statusCode: number, public message: string, public details?: any) {
    super(message);
    this.name = 'APIError';
  }
}

/**
 * Catches errors thrown during API execution and formats them into a standard NextResponse.
 */
export function handleApiError(error: unknown): NextResponse<ApiErrorResponse> {
  console.error('[API Error]:', error);

  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: 'ValidationError',
        message: 'Invalid input data',
        details: error.format(),
      },
      { status: 400 }
    );
  }

  if (error instanceof APIError) {
    return NextResponse.json(
      {
        error: 'APIError',
        message: error.message,
        details: error.details,
      },
      { status: error.statusCode }
    );
  }

  // Handle Prisma errors gracefully without leaking DB details
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const prismaError = error as any;
    if (prismaError.code === 'P2002') {
      return NextResponse.json(
        {
          error: 'ConflictError',
          message: 'A record with this unique value already exists.',
        },
        { status: 409 }
      );
    }
  }

  // Fallback for unexpected errors
  return NextResponse.json(
    {
      error: 'InternalServerError',
      message: 'An unexpected error occurred processing your request.',
    },
    { status: 500 }
  );
}
