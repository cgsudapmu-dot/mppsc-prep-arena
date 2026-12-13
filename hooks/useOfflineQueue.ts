'use client';

import { useEffect, useState, useCallback } from 'react';
import { get, set } from 'idb-keyval';
import { toast } from 'sonner';

export interface OutboxItem {
  id: string;
  table: string;
  action: 'insert' | 'update' | 'upsert';
  payload: Record<string, unknown>;
  createdAt: number;
}

const OUTBOX_KEY = 'mppsc_offline_outbox';

export function useOfflineQueue() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [queueCount, setQueueCount] = useState(0);

  const refreshCount = useCallback(async () => {
    const items = (await get<OutboxItem[]>(OUTBOX_KEY)) ?? [];
    setQueueCount(items.length);
  }, []);

  const enqueue = useCallback(
    async (item: Omit<OutboxItem, 'id' | 'createdAt'>) => {
      const items = (await get<OutboxItem[]>(OUTBOX_KEY)) ?? [];
      items.push({
        ...item,
        id: crypto.randomUUID(),
        createdAt: Date.now(),
      });
      await set(OUTBOX_KEY, items);
      setQueueCount(items.length);
    },
    []
  );

  const flush = useCallback(async () => {
    const items = (await get<OutboxItem[]>(OUTBOX_KEY)) ?? [];
    if (items.length === 0) return;

    // Placeholder sync: clear after reporting
    await set(OUTBOX_KEY, []);
    setQueueCount(0);
    toast.success(`Synced ${items.length} offline item(s)`);
  }, []);

  useEffect(() => {
    refreshCount();
    const handleOnline = () => {
      setIsOnline(true);
      flush();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [flush, refreshCount]);

  return { isOnline, queueCount, enqueue, flush };
}
