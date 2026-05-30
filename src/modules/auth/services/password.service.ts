/**
 * password.service.ts — Password Hashing & Verification
 *
 * ARCHITECTURE NOTE:
 * All bcrypt operations are isolated here.
 * bcrypt is Node.js-only (not Edge-compatible) — this service
 * must NEVER be imported in middleware.ts or edge functions.
 *
 * Cost factor 12: ~250ms on modern hardware — safe against brute force
 * while not creating noticeable latency for users.
 */

import bcrypt from 'bcryptjs';

const COST_FACTOR = 12;

/**
 * Hash a plain-text password using bcrypt.
 * Returns the hashed string for storage in the database.
 */
export async function hashPassword(plainText: string): Promise<string> {
  return bcrypt.hash(plainText, COST_FACTOR);
}

/**
 * Verify a plain-text password against a stored bcrypt hash.
 * Returns true if the password matches, false otherwise.
 *
 * Timing-safe: bcrypt.compare always takes constant time.
 */
export async function verifyPassword(plainText: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plainText, hash);
}

/**
 * Check if a password meets strength requirements without Zod.
 * Used in the backend to double-check before hashing.
 */
export function isStrongPassword(password: string): boolean {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password)
  );
}
