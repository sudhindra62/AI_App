/**
 * notification.repository.ts — NotificationRepository
 *
 * @see docs/modules/MODULES.md#notification-module
 */

import { Prisma, type Notification } from '@prisma/client';
import { prisma } from '@/database/client';
import {
  BaseRepository,
  type PaginationOptions,
  type PaginatedResult,
} from './base.repository';

export type CreateNotificationInput = {
  userId: string;
  type?: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  title: string;
  body: string;
  channels?: Array<'IN_APP' | 'PUSH' | 'EMAIL'>;
  actionUrl?: string;
  actionLabel?: string;
  metadata?: Record<string, unknown>;
  sourceType?: string;
  sourceId?: string;
  expiresAt?: Date;
};

export class NotificationRepository extends BaseRepository<
  Notification,
  CreateNotificationInput,
  { isRead?: boolean }
> {
  async findById(id: string): Promise<Notification | null> {
    return prisma.notification.findUnique({ where: { id } });
  }

  async findMany(options: PaginationOptions = {}): Promise<PaginatedResult<Notification>> {
    const { page = 1, limit = 20, orderDir = 'desc' } = options;
    const skip = this.computeOffset(page, limit);
    const where: Prisma.NotificationWhereInput = {};

    const [data, total] = await Promise.all([
      prisma.notification.findMany({ where, orderBy: { createdAt: orderDir }, skip, take: limit }),
      prisma.notification.count({ where }),
    ]);

    return { data, meta: this.buildMeta(total, options) };
  }

  async findForUser(
    userId: string,
    options: PaginationOptions & { onlyUnread?: boolean } = {}
  ): Promise<PaginatedResult<Notification>> {
    const { page = 1, limit = 20, onlyUnread = false } = options;
    const skip = this.computeOffset(page, limit);

    const where: Prisma.NotificationWhereInput = {
      userId,
      ...(onlyUnread && { isRead: false }),
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    };

    const [data, total] = await Promise.all([
      prisma.notification.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take: limit }),
      prisma.notification.count({ where }),
    ]);

    return { data, meta: this.buildMeta(total, options) };
  }

  async create(data: CreateNotificationInput): Promise<Notification> {
    return prisma.notification.create({
      data: {
        ...data,
        channels: data.channels ?? ['IN_APP'],
        metadata: data.metadata as any,
      } as any,
    });
  }

  async update(id: string, data: { isRead?: boolean }): Promise<Notification> {
    return prisma.notification.update({
      where: { id },
      data: {
        ...data,
        ...(data.isRead && { readAt: new Date() }),
      },
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.notification.delete({ where: { id } });
  }

  async markAllReadForUser(userId: string): Promise<number> {
    const result = await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
    return result.count;
  }

  async countUnreadForUser(userId: string): Promise<number> {
    return prisma.notification.count({
      where: {
        userId,
        isRead: false,
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
    });
  }
}

export const notificationRepository = new NotificationRepository();
