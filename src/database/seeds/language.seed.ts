/**
 * language.seed.ts — Language Seed
 *
 * Seeds the supported language/locale list for the i18n module.
 * IDEMPOTENT: Uses upsert on unique code field.
 */

import { type PrismaClient } from '@prisma/client';

export async function seedLanguages(prisma: PrismaClient): Promise<void> {
  const languages = [
    { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸', isDefault: true, isActive: true, coverage: 100 },
    { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', isDefault: false, isActive: true, coverage: 80 },
    { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', isDefault: false, isActive: true, coverage: 60 },
    { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷', isDefault: false, isActive: true, coverage: 70 },
    { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪', isDefault: false, isActive: true, coverage: 50 },
    { code: 'zh-CN', name: 'Chinese (Simplified)', nativeName: '中文 (简体)', flag: '🇨🇳', isDefault: false, isActive: false, coverage: 20 },
    { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', isDefault: false, isActive: false, isRTL: true, coverage: 10 },
    { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵', isDefault: false, isActive: false, coverage: 10 },
    { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇧🇷', isDefault: false, isActive: false, coverage: 30 },
    { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺', isDefault: false, isActive: false, coverage: 10 },
  ];

  for (const lang of languages) {
    await (prisma as any).language.upsert({
      where: { code: lang.code },
      update: { name: lang.name, nativeName: lang.nativeName, coverage: lang.coverage },
      create: lang,
    });
  }
}
