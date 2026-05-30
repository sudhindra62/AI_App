/**
 * auth.service.ts — Core Authentication Business Logic
 *
 * ARCHITECTURE NOTE:
 * Contains all auth-related use cases that sit between Server Actions and the DB.
 * This service is Node.js-only (uses bcrypt + Prisma) — never run on Edge.
 *
 * Methods:
 *   - authenticateWithCredentials: validates email/password, returns user or error
 *   - registerUser: creates a new user with hashed password
 *   - getUserById: fetches user by ID for JWT callbacks
 *   - updateProfile: updates user profile fields
 *   - changePassword: verifies old password + sets new one
 *
 * @see src/modules/auth/README.md
 */

import { prisma } from '@/database/client';
import { hashPassword, verifyPassword } from './password.service';
import { revokeAllSessions } from './session.service';
import { auditLogRepository } from '@/database/repositories/audit-log.repository';
import type { AuthActionResult, AuthUser } from '../types/auth.types';
import type { RegisterSchema } from '../validators/register.validator';
import type { ProfileUpdateSchema } from '../validators/profile.validator';

// ── Authenticate with Credentials ─────────────────────────────────────────────

/**
 * Validate email/password and return a sanitized user object.
 * Called by the Credentials provider's authorize() function.
 */
export async function authenticateWithCredentials(
  email: string,
  password: string
): Promise<AuthUser | null> {
  // 1. Find the user (case-insensitive email)
  const user = await prisma.user.findFirst({
    where: {
      email: { equals: email, mode: 'insensitive' },
      deletedAt: null,
    },
  });

  // 2. User not found — return null (same response as wrong password for security)
  if (!user) return null;

  // 3. Account is suspended
  if (!user.isActive) return null;

  // 4. User has no password (OAuth-only account)
  if (!user.hashedPassword) return null;

  // 5. Verify password
  const isValid = await verifyPassword(password, user.hashedPassword);
  if (!isValid) return null;

  // 6. Record login activity
  await prisma.user.update({
    where: { id: user.id },
    data: {
      lastLoginAt: new Date(),
      loginCount: { increment: 1 },
    },
  });

  // 7. Audit log
  await auditLogRepository.log({
    userId: user.id,
    userEmail: user.email,
    userRole: user.role,
    action: 'LOGIN',
    resourceType: 'User',
    resourceId: user.id,
    resourceName: user.email,
    metadata: { provider: 'credentials' },
  });

  // 8. Return sanitized user (no hashedPassword)
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    image: user.image,
    role: user.role as any,
    isActive: user.isActive,
    emailVerified: user.emailVerified,
  };
}

// ── Register User ──────────────────────────────────────────────────────────────

/**
 * Register a new user with email/password.
 * Checks for duplicate email, hashes password, creates user record.
 */
export async function registerUser(
  data: RegisterSchema
): Promise<AuthActionResult<{ userId: string }>> {
  // 1. Check for existing user (including soft-deleted)
  const existing = await prisma.user.findUnique({
    where: { email: data.email.toLowerCase() },
  });

  if (existing) {
    return {
      success: false,
      error: 'An account with this email already exists.',
      fieldErrors: { email: ['This email is already registered'] },
    };
  }

  // 2. Hash password
  const hashedPassword = await hashPassword(data.password);

  // 3. Create user
  const user = await prisma.user.create({
    data: {
      email: data.email.toLowerCase(),
      name: data.name,
      hashedPassword,
      role: 'USER',
      isActive: true,
    },
  });

  // 4. Audit log
  await auditLogRepository.log({
    userId: user.id,
    userEmail: user.email,
    action: 'CREATE',
    resourceType: 'User',
    resourceId: user.id,
    resourceName: user.email,
    metadata: { registrationMethod: 'credentials' },
  });

  return { success: true, data: { userId: user.id }, message: 'Account created successfully!' };
}

// ── Get User by ID ─────────────────────────────────────────────────────────────

/**
 * Fetch a user by ID for JWT token enrichment.
 * Returns null if user is deleted or inactive.
 */
export async function getUserById(id: string): Promise<AuthUser | null> {
  const user = await prisma.user.findFirst({
    where: { id, deletedAt: null, isActive: true },
  });

  if (!user) return null;

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    image: user.image,
    role: user.role as any,
    isActive: user.isActive,
    emailVerified: user.emailVerified,
  };
}

// ── Update Profile ─────────────────────────────────────────────────────────────

/**
 * Update a user's profile information.
 * Handles both profile fields and optional password change.
 */
export async function updateUserProfile(
  userId: string,
  data: ProfileUpdateSchema
): Promise<AuthActionResult<{ user: AuthUser }>> {
  const user = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null },
  });

  if (!user) {
    return { success: false, error: 'User not found.' };
  }

  // If changing password, verify current password first
  if (data.newPassword && data.newPassword.length > 0) {
    if (!user.hashedPassword) {
      return {
        success: false,
        error: 'Cannot set password on an OAuth account. Link a password through settings.',
      };
    }
    if (!data.currentPassword) {
      return { success: false, error: 'Current password is required to change password.' };
    }
    const isValid = await verifyPassword(data.currentPassword, user.hashedPassword);
    if (!isValid) {
      return {
        success: false,
        error: 'Current password is incorrect.',
        fieldErrors: { currentPassword: ['Incorrect password'] },
      };
    }
  }

  // Build update payload
  const updateData: Record<string, unknown> = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.bio !== undefined) updateData.bio = data.bio;
  if (data.image !== undefined && data.image !== '') updateData.image = data.image;
  if (data.newPassword && data.newPassword.length > 0) {
    updateData.hashedPassword = await hashPassword(data.newPassword);
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: updateData,
  });

  // Audit log
  await auditLogRepository.log({
    userId,
    userEmail: user.email,
    action: 'UPDATE',
    resourceType: 'User',
    resourceId: userId,
    resourceName: user.email,
    changedFields: Object.keys(updateData).reduce((acc, key) => {
      if (key !== 'hashedPassword') {
        acc[key] = { old: (user as any)[key], new: updateData[key] };
      }
      return acc;
    }, {} as Record<string, { old: unknown; new: unknown }>),
  });

  // If password changed, revoke all other sessions
  if (data.newPassword && data.newPassword.length > 0) {
    await revokeAllSessions(userId);
  }

  return {
    success: true,
    data: {
      user: {
        id: updated.id,
        email: updated.email,
        name: updated.name,
        image: updated.image,
        role: updated.role as any,
        isActive: updated.isActive,
        emailVerified: updated.emailVerified,
      },
    },
    message: 'Profile updated successfully!',
  };
}

// ── Handle OAuth Sign In ───────────────────────────────────────────────────────

/**
 * Called on successful OAuth login.
 * Ensures the user is active and records login activity.
 */
export async function handleOAuthSignIn(
  email: string,
  provider: string
): Promise<boolean> {
  const user = await prisma.user.findFirst({
    where: { email: { equals: email, mode: 'insensitive' }, deletedAt: null },
  });

  if (user && !user.isActive) {
    return false; // Block suspended accounts
  }

  if (user) {
    // Update login activity for existing OAuth users
    await prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date(),
        loginCount: { increment: 1 },
      },
    });

    await auditLogRepository.log({
      userId: user.id,
      userEmail: user.email,
      action: 'LOGIN',
      resourceType: 'User',
      resourceId: user.id,
      metadata: { provider },
    });
  }

  return true; // Allow sign in (new OAuth user will be created by NextAuth adapter)
}
