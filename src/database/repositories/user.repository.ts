/**
 * user.repository.ts — UserRepository
 *
 * ARCHITECTURE NOTE:
 * Provides all database operations for the User model.
 * Enforces soft-delete filtering: all find methods exclude deletedAt != null.
 * Direct DB access is restricted to this class (no Prisma in use-cases).
 *
 * Soft-delete behavior:
 *   - findById / findByEmail: only return non-deleted users
 *   - findDeleted: only returns soft-deleted users (for admin recovery)
 *   - softDelete: sets deletedAt to NOW()
 *   - restore: clears deletedAt
 *
 * @see docs/database/DATABASE_ARCHITECTURE.md
 */

import { Prisma, type User } from '@prisma/client';
import { prisma } from '@/database/client';
import {
  BaseRepository,
  type PaginationOptions,
  type PaginatedResult,
} from './base.repository';

// ── Input Types ────────────────────────────────────────────────────────────────

export type CreateUserInput = {
  email: string;
  name?: string;
  hashedPassword?: string;
  image?: string;
  role?: 'USER' | 'ADMIN' | 'SUPER_ADMIN';
};

export type UpdateUserInput = {
  name?: string;
  image?: string;
  bio?: string;
  isActive?: boolean;
  lastLoginAt?: Date;
  loginCount?: number;
  role?: 'USER' | 'ADMIN' | 'SUPER_ADMIN';
};

// ── Repository ────────────────────────────────────────────────────────────────

export class UserRepository extends BaseRepository<User, CreateUserInput, UpdateUserInput> {

  /**
   * Find a non-deleted user by their CUID.
   */
  async findById(id: string): Promise<User | null> {
    return prisma.user.findFirst({
      where: { id, deletedAt: null },
    });
  }

  /**
   * Find a non-deleted user by their email address.
   */
  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findFirst({
      where: {
        email: { equals: email, mode: 'insensitive' },
        deletedAt: null,
      },
    });
  }

  /**
   * List all non-deleted users with pagination and sorting.
   */
  async findMany(options: PaginationOptions = {}): Promise<PaginatedResult<User>> {
    const { page = 1, limit = 20, orderBy = 'createdAt', orderDir = 'desc' } = options;
    const skip = this.computeOffset(page, limit);

    const where: Prisma.UserWhereInput = { deletedAt: null };

    const [data, total] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { [orderBy]: orderDir },
        skip,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    return { data, meta: this.buildMeta(total, options) };
  }

  /**
   * Create a new user.
   */
  async create(data: CreateUserInput): Promise<User> {
    return prisma.user.create({ data });
  }

  /**
   * Update a user's profile or settings.
   */
  async update(id: string, data: UpdateUserInput): Promise<User> {
    return prisma.user.update({ where: { id }, data });
  }

  /**
   * Hard-delete a user and all cascade data.
   * WARNING: This is irreversible. Prefer softDelete() for user-facing flows.
   */
  async delete(id: string): Promise<void> {
    await prisma.user.delete({ where: { id } });
  }

  // ── Soft Delete ───────────────────────────────────────────────────

  /**
   * Soft-delete a user by setting deletedAt.
   * The user cannot log in after soft-deletion.
   */
  async softDelete(id: string): Promise<User> {
    return prisma.user.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
  }

  /**
   * Restore a soft-deleted user.
   */
  async restore(id: string): Promise<User> {
    return prisma.user.update({
      where: { id },
      data: { deletedAt: null, isActive: true },
    });
  }

  /**
   * Find only soft-deleted users (for admin recovery dashboard).
   */
  async findDeleted(options: PaginationOptions = {}): Promise<PaginatedResult<User>> {
    const { page = 1, limit = 20 } = options;
    const skip = this.computeOffset(page, limit);
    const where: Prisma.UserWhereInput = { deletedAt: { not: null } };

    const [data, total] = await Promise.all([
      prisma.user.findMany({ where, skip, take: limit, orderBy: { deletedAt: 'desc' } }),
      prisma.user.count({ where }),
    ]);

    return { data, meta: this.buildMeta(total, options) };
  }

  // ── Queries ───────────────────────────────────────────────────────

  /**
   * Record a successful login for audit and activity tracking.
   */
  async recordLogin(id: string): Promise<void> {
    await prisma.user.update({
      where: { id },
      data: {
        lastLoginAt: new Date(),
        loginCount: { increment: 1 },
      },
    });
  }

  /**
   * Count total active (non-deleted) users.
   */
  async countActive(): Promise<number> {
    return prisma.user.count({ where: { deletedAt: null, isActive: true } });
  }

  /**
   * Find users by role (for admin dashboard).
   */
  async findByRole(
    role: 'USER' | 'ADMIN' | 'SUPER_ADMIN',
    options: PaginationOptions = {}
  ): Promise<PaginatedResult<User>> {
    const { page = 1, limit = 20 } = options;
    const skip = this.computeOffset(page, limit);
    const where: Prisma.UserWhereInput = { role, deletedAt: null };

    const [data, total] = await Promise.all([
      prisma.user.findMany({ where, skip, take: limit }),
      prisma.user.count({ where }),
    ]);

    return { data, meta: this.buildMeta(total, options) };
  }
}

// Singleton export
export const userRepository = new UserRepository();
