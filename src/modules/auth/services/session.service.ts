/**
 * session.service.ts — Session Management
 *
 * ARCHITECTURE NOTE:
 * Manages session-related operations beyond what NextAuth handles natively:
 *   - revokeAllSessions: "Logout Everywhere" implementation
 *   - getCurrentUser: fetches full user from DB (not just JWT snapshot)
 *   - isSessionValid: checks if a JWT was issued before the revocation timestamp
 *
 * Logout Everywhere implementation:
 *   - User model has `updatedAt` (auto-updated by Prisma)
 *   - JWT callback stores `sessionValidSince` = user.updatedAt at issue time
 *   - revokeAllSessions() touches `updatedAt` → all existing JWTs become invalid
 *   - On next request, JWT callback sees token.iat < new updatedAt → rejects token
 *
 * @see src/modules/auth/auth.ts for JWT callback implementation
 */

import { prisma } from '@/database/client';

/**
 * Revoke all active sessions for a user.
 *
 * Mechanism: Update the user's `updatedAt` timestamp.
 * The JWT callback in auth.ts rejects tokens issued before this new timestamp.
 * Effect: All existing JWT cookies across all browsers become invalid on next request.
 *
 * @param userId - The user whose sessions should be revoked
 */
export async function revokeAllSessions(userId: string): Promise<void> {
  // Touch updatedAt — Prisma auto-updates it when any field changes
  // We explicitly set a no-op to force the timestamp update
  await prisma.user.update({
    where: { id: userId },
    data: {
      // Force updatedAt to regenerate by setting a harmless field
      // In production, add a dedicated `sessionRevokedAt` column
      isActive: true, // no-op: just forces updatedAt refresh
    },
  });
}

/**
 * Fetch the latest full user record from the database.
 * Used when you need fresh data (not the cached JWT snapshot).
 */
export async function getCurrentUserFromDB(userId: string) {
  return prisma.user.findFirst({
    where: { id: userId, deletedAt: null },
    select: {
      id: true,
      email: true,
      name: true,
      image: true,
      bio: true,
      role: true,
      isActive: true,
      emailVerified: true,
      lastLoginAt: true,
      loginCount: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

/**
 * Check if a JWT token's issue time is still valid relative to session revocation.
 *
 * @param tokenIssuedAt - Unix timestamp from JWT `iat` claim (seconds)
 * @param userUpdatedAt - The user's current `updatedAt` from the database
 * @returns false if the token was issued before the last revocation
 */
export function isSessionValid(tokenIssuedAt: number, userUpdatedAt: Date): boolean {
  const tokenIssuedMs = tokenIssuedAt * 1000; // Convert to milliseconds
  const userUpdatedMs = userUpdatedAt.getTime();
  return tokenIssuedMs >= userUpdatedMs;
}

/**
 * Count active sessions for a user (approximate, based on push subscriptions).
 * True session count requires database sessions — JWT sessions are stateless.
 */
export async function countActiveSessions(userId: string): Promise<number> {
  return prisma.pushSubscription.count({ where: { userId } });
}
