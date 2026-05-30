/**
 * i18n.types.ts — TypeScript definitions for i18n dictionaries
 */

import type en from '../dictionaries/en.json';

// We extract the type from the English dictionary to ensure all other
// dictionaries (hi, kn) adhere strictly to the English keys.
export type Dictionary = typeof en;

export type TranslationKey = keyof Dictionary;
