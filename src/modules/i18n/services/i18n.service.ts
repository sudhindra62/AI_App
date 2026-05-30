/**
 * i18n.service.ts — Dynamic Dictionary Loader
 *
 * Implements lazy loading of localization dictionaries so the client
 * only downloads the JSON strings for their active language.
 */

import { i18nConfig, Locale } from '../config/i18n.config';
import 'server-only'; // Ensure this only runs on the server

// We use dynamic imports to code-split the JSON files.
const dictionaries = {
  en: () => import('../dictionaries/en.json').then((module) => module.default),
  hi: () => import('../dictionaries/hi.json').then((module) => module.default),
  kn: () => import('../dictionaries/kn.json').then((module) => module.default),
};

/**
 * Loads the dictionary for the specified locale.
 * Falls back to the default locale (en) if the requested locale is not found.
 */
export async function getDictionary(locale: Locale) {
  // Ensure the locale is strictly one of the supported ones
  if (!i18nConfig.locales.includes(locale)) {
    locale = i18nConfig.defaultLocale;
  }
  
  return dictionaries[locale]();
}
