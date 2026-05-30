'use client';

import React, { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { i18nConfig, localeMetadata, Locale } from '../config/i18n.config';

export function LanguageSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // Extract current locale from pathname. e.g. /hi/dashboard -> "hi"
  const getLocaleFromPathname = (): Locale => {
    const segments = pathname.split('/');
    if (segments.length > 1 && i18nConfig.locales.includes(segments[1] as Locale)) {
      return segments[1] as Locale;
    }
    return i18nConfig.defaultLocale;
  };

  const currentLocale = getLocaleFromPathname();

  const switchLocale = (newLocale: Locale) => {
    setIsOpen(false);
    if (newLocale === currentLocale) return;

    const segments = pathname.split('/');
    // Replace the first segment if it's a locale
    if (segments.length > 1 && i18nConfig.locales.includes(segments[1] as Locale)) {
      segments[1] = newLocale;
    } else {
      // Otherwise insert it (e.g. /dashboard -> /hi/dashboard)
      segments.splice(1, 0, newLocale);
    }

    const newPath = segments.join('/') || '/';
    router.push(newPath);
  };

  const activeMeta = localeMetadata[currentLocale];

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex justify-center items-center w-full rounded-md border border-gray-300 dark:border-gray-700 shadow-sm px-4 py-2 bg-white dark:bg-gray-900 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 focus:outline-none"
      >
        <span className="mr-2">{activeMeta.flag}</span>
        {activeMeta.nativeName}
        <svg className="-mr-1 ml-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>

      {isOpen && (
        <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white dark:bg-gray-900 ring-1 ring-black ring-opacity-5 z-50">
          <div className="py-1" role="menu">
            {i18nConfig.locales.map((locale) => (
              <button
                key={locale}
                onClick={() => switchLocale(locale)}
                className={`block w-full text-left px-4 py-2 text-sm ${
                  locale === currentLocale
                    ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
                role="menuitem"
              >
                <span className="mr-2">{localeMetadata[locale].flag}</span>
                {localeMetadata[locale].nativeName}
                <span className="ml-2 text-xs text-gray-400">({localeMetadata[locale].name})</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
