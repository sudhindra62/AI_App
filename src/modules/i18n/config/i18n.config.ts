/**
 * i18n.config.ts — Internationalization Configuration
 */

export const i18nConfig = {
  defaultLocale: 'en',
  locales: ['en', 'hi', 'kn'],
} as const;

export type Locale = (typeof i18nConfig)['locales'][number];

// Metadata for the UI Language Switcher
export const localeMetadata: Record<Locale, { name: string; nativeName: string; flag: string }> = {
  en: {
    name: 'English',
    nativeName: 'English',
    flag: '🇺🇸',
  },
  hi: {
    name: 'Hindi',
    nativeName: 'हिन्दी',
    flag: '🇮🇳',
  },
  kn: {
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    flag: '🇮🇳',
  }
};
