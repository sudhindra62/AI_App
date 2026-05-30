/**
 * index.ts — i18n Module Public API
 */

export { i18nConfig, localeMetadata } from './config/i18n.config';
export type { Locale } from './config/i18n.config';
export type { Dictionary, TranslationKey } from './types/i18n.types';
export { getDictionary } from './services/i18n.service';
export { LanguageSwitcher } from './components/LanguageSwitcher';
