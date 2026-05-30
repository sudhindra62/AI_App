/**
 * user.seed.ts — User Seed
 *
 * Seeds demo users: one SUPER_ADMIN, one ADMIN, one demo USER.
 * IDEMPOTENT: Uses upsert on unique email.
 *
 * WARNING: These are demo credentials only. Change in production via env vars.
 */

import { type PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

export async function seedUsers(prisma: PrismaClient): Promise<{
  superAdmin: any;
  adminUser: any;
  demoUser: any;
}> {
  // Hash passwords (cost factor 12 for production-realistic hashing)
  const [superAdminHash, adminHash, demoHash] = await Promise.all([
    bcrypt.hash('SuperAdmin@AppForge2024!', 12),
    bcrypt.hash('Admin@AppForge2024!', 12),
    bcrypt.hash('Demo@AppForge2024!', 12),
  ]);

  const superAdmin = await (prisma as any).user.upsert({
    where: { email: 'superadmin@appforge.ai' },
    update: { name: 'Super Admin', role: 'SUPER_ADMIN' },
    create: {
      email: 'superadmin@appforge.ai',
      name: 'Super Admin',
      hashedPassword: superAdminHash,
      role: 'SUPER_ADMIN',
      isActive: true,
      emailVerified: new Date(),
      image: null,
    },
  });

  const adminUser = await (prisma as any).user.upsert({
    where: { email: 'admin@appforge.ai' },
    update: { name: 'Admin User', role: 'ADMIN' },
    create: {
      email: 'admin@appforge.ai',
      name: 'Admin User',
      hashedPassword: adminHash,
      role: 'ADMIN',
      isActive: true,
      emailVerified: new Date(),
    },
  });

  const demoUser = await (prisma as any).user.upsert({
    where: { email: 'demo@appforge.ai' },
    update: { name: 'Demo User' },
    create: {
      email: 'demo@appforge.ai',
      name: 'Demo User',
      hashedPassword: demoHash,
      role: 'USER',
      isActive: true,
      emailVerified: new Date(),
      bio: 'AppForge AI demo account — explore all features!',
    },
  });

  return { superAdmin, adminUser, demoUser };
}
