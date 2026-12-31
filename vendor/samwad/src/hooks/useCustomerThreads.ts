import { useState, useEffect, useCallback } from 'react';
import {
  getCachedThreads,
  subscribeToSamwadDB,
  saveCachedThreads,
  SamwadThreadItem,
} from '../store/samwadStore';
import { useSamwadApi } from './useSamwadApi';

export function useCustomerThreads() {
  const [threads, setThreads] = useState<SamwadThreadItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { fetchThreads } = useSamwadApi();

  const fetchNetworkThreads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchThreads({ limit: 100 });
      if (Array.isArray(data)) {
        setThreads(data);
        await saveCachedThreads(data);
      }
      return data;
    } catch (err: any) {
      console.warn('Network sync threads note:', err);
      setError(err?.message || 'Failed to sync threads');
      return [];
    } finally {
      setLoading(false);
    }
  }, [fetchThreads]);

  useEffect(() => {
    let isMounted = true;

    // 1. Instant load from IndexedDB
    getCachedThreads().then((cached) => {
      if (isMounted && cached && cached.length > 0) {
        setThreads(cached);
      }
    });

    // 2. Subscribe to live IndexedDB stream
    const unsubscribe = subscribeToSamwadDB(() => {
      getCachedThreads().then((cached) => {
        if (isMounted && cached) {
          setThreads(cached);
        }
      });
    });

    // 3. Network fetch
    fetchNetworkThreads();

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [fetchNetworkThreads]);

  return {
    threads,
    loading,
    error,
    refreshThreads: fetchNetworkThreads,
  };
}
