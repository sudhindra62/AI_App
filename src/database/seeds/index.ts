/**
 * index.ts — Master Seed Runner
 *
 * ARCHITECTURE NOTE:
 * Seeds are run in dependency order:
 *   1. SystemSettings — platform config (no dependencies)
 *   2. Languages — i18n locale list (no dependencies)
 *   3. Users — admin + demo users
 *   4. Applications — demo applications (depends on users)
 *   5. Entities + Fields — demo schema (depends on applications)
 *
 * Run with: npm run db:seed
 * Or via Prisma: npx prisma db seed
 *
 * IDEMPOTENT: All seeds use upsert — safe to re-run without duplicating data.
 */

import { PrismaClient } from '@prisma/client';
import { seedSystemSettings } from './system-settings.seed';
import { seedLanguages } from './language.seed';
import { seedUsers } from './user.seed';
import { seedApplications } from './application.seed';

const prisma = new PrismaClient({
  log: ['warn', 'error'],
});

async function main() {
  console.log('\n🌱 AppForge AI — Starting database seed...\n');
  const startTime = Date.now();

  try {
    // 1. System Settings
    console.log('📋 Seeding SystemSettings...');
    await seedSystemSettings(prisma);
    console.log('   ✅ SystemSettings done');

    // 2. Languages
    console.log('🌍 Seeding Languages...');
    await seedLanguages(prisma);
    console.log('   ✅ Languages done');

    // 3. Users
    console.log('👤 Seeding Users...');
    const { adminUser, demoUser } = await seedUsers(prisma);
    console.log(`   ✅ Users done (admin: ${adminUser.email}, demo: ${demoUser.email})`);

    // 4. Applications + Entities + Fields
    console.log('🚀 Seeding Demo Applications...');
    await seedApplications(prisma, demoUser.id);
    console.log('   ✅ Demo Applications done');

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`\n✨ Database seed complete in ${duration}s\n`);
  } catch (error) {
    console.error('\n❌ Seed failed:', error);
    throw error;
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
