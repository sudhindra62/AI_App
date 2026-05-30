'use client';

import { useEffect } from 'react';

/**
 * PWAManager mounts at the root layout.
 * It registers the Service Worker for caching and background sync capabilities.
 */
export function PWAManager() {
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      'serviceWorker' in navigator &&
      process.env.NODE_ENV === 'production'
    ) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('PWA Service Worker registered with scope:', registration.scope);
        })
        .catch((error) => {
          console.error('PWA Service Worker registration failed:', error);
        });
    }
  }, []);

  return null; // This is a logic-only component
}
