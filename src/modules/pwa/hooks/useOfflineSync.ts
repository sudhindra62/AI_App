'use client';

import { useState, useCallback, useEffect } from 'react';
import { getPendingPayloads, removeSyncPayload } from '../services/sync-queue';
import { useNetworkStatus } from './useNetworkStatus';

/**
 * Hook to manage the processing of the offline sync queue.
 * Automatically attempts to flush the queue when the network reconnects.
 */
export function useOfflineSync() {
  const isOnline = useNetworkStatus();
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  const checkQueueSize = useCallback(async () => {
    try {
      const payloads = await getPendingPayloads();
      setPendingCount(payloads.length);
    } catch {
      // Ignore indexeddb errors in SSR
    }
  }, []);

  const triggerSync = useCallback(async () => {
    if (!isOnline) return;

    setIsSyncing(true);
    try {
      const payloads = await getPendingPayloads();
      for (const payload of payloads) {
        try {
          const res = await fetch(payload.url, {
            method: payload.method,
            headers: payload.headers,
            body: payload.body,
          });

          if (res.ok || res.status >= 400) {
            // Remove from queue if successful OR if it permanently failed (e.g. 400 Bad Request)
            // We don't want to get stuck in an infinite retry loop for malformed data
            if (payload.id) {
              await removeSyncPayload(payload.id);
            }
          }
        } catch (error) {
          console.error('Failed to sync payload', payload, error);
          // Network failed again, break out and wait for next online event
          break;
        }
      }
    } finally {
      setIsSyncing(false);
      checkQueueSize();
    }
  }, [isOnline, checkQueueSize]);

  // Trigger sync automatically when coming back online
  useEffect(() => {
    if (isOnline) {
      triggerSync();
    } else {
      checkQueueSize(); // Update badge count when offline
    }
  }, [isOnline, triggerSync, checkQueueSize]);

  // Listen for messages from the Service Worker (Background Sync API)
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.serviceWorker) return;

    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'SYNC_COMPLETE') {
        checkQueueSize();
      }
    };

    navigator.serviceWorker.addEventListener('message', handleMessage);
    return () => navigator.serviceWorker.removeEventListener('message', handleMessage);
  }, [checkQueueSize]);

  return { isSyncing, pendingCount, triggerSync };
}
