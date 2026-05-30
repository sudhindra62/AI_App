'use client';

import React from 'react';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { useOfflineSync } from '../hooks/useOfflineSync';

/**
 * A global banner that appears when the user loses internet connection.
 * It also displays the number of pending actions queued in IndexedDB.
 */
export function OfflineIndicator() {
  const isOnline = useNetworkStatus();
  const { pendingCount, isSyncing } = useOfflineSync();

  if (isOnline && pendingCount === 0 && !isSyncing) return null;

  return (
    <div className={`fixed bottom-4 right-4 max-w-sm rounded-lg shadow-lg p-4 transition-all z-50 ${
      !isOnline 
        ? 'bg-yellow-50 dark:bg-yellow-900/90 border border-yellow-200 dark:border-yellow-700' 
        : 'bg-green-50 dark:bg-green-900/90 border border-green-200 dark:border-green-700'
    }`}>
      <div className="flex items-start">
        <div className="flex-shrink-0 pt-0.5">
          {!isOnline ? (
            <svg className="h-5 w-5 text-yellow-600 dark:text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3.28 2.22a.75.75 0 00-1.06 1.06l14.5 14.5a.75.75 0 101.06-1.06l-1.1-1.1A8.995 8.995 0 0019 10a9 9 0 00-15.684-6.024l-1.12-1.12zM5.3 6.36l1.414 1.414a4.5 4.5 0 015.657 5.657l1.414 1.414a6.5 6.5 0 00-8.485-8.485z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg className={`h-5 w-5 text-green-600 dark:text-green-400 ${isSyncing ? 'animate-spin' : ''}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M15.312 11.424a5.5 5.5 0 01-9.201 2.466l-.312-.311h2.433a.75.75 0 000-1.5H3.989a.75.75 0 00-.75.75v4.242a.75.75 0 001.5 0v-2.43l.31.31a7 7 0 0011.712-3.138.75.75 0 00-1.449-.39zm1.23-3.723a.75.75 0 00.219-.53V2.929a.75.75 0 00-1.5 0V5.36l-.31-.31A7 7 0 003.239 8.188a.75.75 0 101.448.389A5.5 5.5 0 0113.89 6.11l.311.31h-2.432a.75.75 0 000 1.5h4.243a.75.75 0 00.53-.219z" clipRule="evenodd" />
            </svg>
          )}
        </div>
        <div className="ml-3">
          <h3 className={`text-sm font-medium ${
            !isOnline ? 'text-yellow-800 dark:text-yellow-200' : 'text-green-800 dark:text-green-200'
          }`}>
            {!isOnline ? 'You are offline' : isSyncing ? 'Syncing...' : 'Back online'}
          </h3>
          <div className={`mt-1 text-sm ${
            !isOnline ? 'text-yellow-700 dark:text-yellow-300' : 'text-green-700 dark:text-green-300'
          }`}>
            {!isOnline 
              ? `Working offline. ${pendingCount > 0 ? `${pendingCount} action(s) pending sync.` : 'Changes will be saved locally.'}`
              : isSyncing 
                ? `Syncing ${pendingCount} pending action(s) to the cloud...`
                : 'All actions synced successfully.'
            }
          </div>
        </div>
      </div>
    </div>
  );
}
