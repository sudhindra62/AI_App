/**
 * rate-limiter.ts — Dynamic API Rate Limiting
 *
 * Pluggable interface for rate limiting incoming dynamic API requests.
 * Currently uses an in-memory Map for demonstration/development purposes.
 * For production, this should be swapped to Redis (e.g. using @upstash/ratelimit).
 */

import { APIError } from './error-engine';

const rateLimitCache = new Map<string, { count: number; resetTime: number }>();

const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 60; // 60 requests per minute

/**
 * Enforces rate limiting per IP or User ID.
 * Throws a 429 APIError if the limit is exceeded.
 */
export async function applyRateLimit(identifier: string): Promise<void> {
  const now = Date.now();
  const record = rateLimitCache.get(identifier);

  if (!record || now > record.resetTime) {
    // New window
    rateLimitCache.set(identifier, {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW_MS,
    });
    return;
  }

  if (record.count >= MAX_REQUESTS_PER_WINDOW) {
    throw new APIError(
      429,
      'Too Many Requests',
      { retryAfter: Math.ceil((record.resetTime - now) / 1000) }
    );
  }

  record.count++;
  rateLimitCache.set(identifier, record);
}

/**
 * Periodically clears stale records to prevent memory leaks in the Node process.
 */
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, value] of rateLimitCache.entries()) {
      if (now > value.resetTime) {
        rateLimitCache.delete(key);
      }
    }
  }, RATE_LIMIT_WINDOW_MS * 2);
}
