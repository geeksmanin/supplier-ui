import { useState, useEffect, useCallback, useRef } from 'react';
import { apiClient, getActiveTenant } from '@geeksman/core-ui';
import {
  LiveInventoryRecord,
  getLiveStock,
  getLiveStocksByVariant,
  upsertLiveStock,
  bulkUpsertLiveStocks,
  clearLiveInventoryCache,
} from '../utils/inventoryIndexedDB';
import {
  subscribeStockUpdate,
  subscribeConnectionStatus,
  isInventorySSEConnected,
  notifyCacheCleared,
} from '../utils/inventorySSEClient';

export interface UseLiveInventoryOptions {
  variantId?: string | number;
  locationId?: string | number;
  batchId?: number | null;
  batchCode?: string;
  forceBackend?: boolean;
  fetchStrategy?: 'stale-while-revalidate' | 'cache-first' | 'network-only';
  autoSubscribeSSE?: boolean; // default true
}

export interface UseLiveInventoryResult {
  stock: LiveInventoryRecord | null;
  stocks: LiveInventoryRecord[];
  loading: boolean;
  isLive: boolean;
  lastUpdated: Date | null;
  error: string | null;
  fetchStock: (overrideOptions?: { forceBackend?: boolean }) => Promise<LiveInventoryRecord | null>;
  refresh: () => Promise<void>;
}

/**
 * useLiveInventory
 * High-performance hook for real-time live stock display.
 * Reads from IndexedDB for 0ms initial render, subscribes to SSE stock delta pushes,
 * and provides full refresh (empty IndexedDB cache + re-query authoritative backend summary tables).
 */
export function useLiveInventory(options: UseLiveInventoryOptions = {}): UseLiveInventoryResult {
  const {
    variantId,
    locationId,
    batchId,
    fetchStrategy = 'stale-while-revalidate',
    forceBackend = false,
    autoSubscribeSSE = true,
  } = options;

  const [stock, setStock] = useState<LiveInventoryRecord | null>(null);
  const [stocks, setStocks] = useState<LiveInventoryRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isLive, setIsLive] = useState<boolean>(isInventorySSEConnected());
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isMountedRef = useRef<boolean>(true);
  const variantIdStr = variantId !== undefined && variantId !== null ? String(variantId) : '';
  const locationIdStr = locationId !== undefined && locationId !== null ? String(locationId) : '';

  // 1. Initial Load from IndexedDB
  const loadFromIndexedDB = useCallback(async () => {
    if (!variantIdStr) return null;
    const tenantCode = getActiveTenant();

    try {
      if (locationIdStr) {
        const cached = await getLiveStock(tenantCode, locationIdStr, variantIdStr, batchId);
        if (cached && isMountedRef.current) {
          setStock(cached);
          setLastUpdated(new Date(cached.updated_at));
          return cached;
        }
      } else {
        const allByVariant = await getLiveStocksByVariant(tenantCode, variantIdStr);
        if (allByVariant.length > 0 && isMountedRef.current) {
          setStocks(allByVariant);
          setStock(allByVariant[0]);
          setLastUpdated(new Date(allByVariant[0].updated_at));
          return allByVariant[0];
        }
      }
    } catch (err: any) {
      console.warn('[useLiveInventory] Failed to read from IndexedDB:', err);
    }
    return null;
  }, [variantIdStr, locationIdStr, batchId]);

  // 2. Query Authoritative Backend Summary Endpoint
  const fetchFromBackend = useCallback(async (): Promise<LiveInventoryRecord | null> => {
    if (!variantIdStr) return null;
    const tenantCode = getActiveTenant();

    try {
      const now = Date.now();

      // 1. Prioritize authoritative double-entry stock ledger breakdown
      try {
        const bdRes = await apiClient
          .get('/inventory/stocks/breakdown', { params: { variant_id: variantIdStr } })
          .catch(() => null);
        const bd = bdRes?.data?.data || bdRes?.data;
        if (bd && (bd.total_stock !== undefined || bd.storage !== undefined)) {
          const passedQty = Number(bd.storage ?? bd.total_stock ?? 0);
          const failedQty = Number(bd.damaged ?? 0);
          const record: LiveInventoryRecord = {
            tenant_code: tenantCode,
            location_id: locationIdStr || 'default',
            variant_id: variantIdStr,
            batch_id: null,
            passed_quantity: passedQty,
            failed_quantity: failedQty,
            updated_at: now,
            source: 'backend',
          };
          await bulkUpsertLiveStocks([record]);
          if (isMountedRef.current) {
            setStocks([record]);
            setStock(record);
            setLastUpdated(new Date(now));
          }
          return record;
        }
      } catch (bdErr) {
        // Fallback to stock list endpoint below
      }

      const params: Record<string, any> = {
        variant_id: variantIdStr,
        limit: 100,
      };
      if (locationIdStr) {
        params.location_id = locationIdStr;
      }

      const res = await apiClient
        .get('/api/v1/inventory/stocks', { params })
        .catch(() => apiClient.get('/inventory/stocks', { params }));

      const items: any[] = res?.data?.data || [];
      const records: LiveInventoryRecord[] = [];

      if (items.length > 0) {
        for (const it of items) {
          records.push({
            tenant_code: tenantCode,
            location_id: String(it.location_id || locationIdStr || 'default'),
            variant_id: variantIdStr,
            batch_id: it.batch_id !== undefined ? it.batch_id : null,
            batch_code: it.batch_code || it.batch_number || '',
            passed_quantity: Number(it.available_quantity ?? it.passed_quantity ?? 0),
            failed_quantity: Number(it.damaged_quantity ?? it.failed_quantity ?? 0),
            updated_at: now,
            source: 'backend',
          });
        }
      } else {
        // Record 0 stock entry if not found
        records.push({
          tenant_code: tenantCode,
          location_id: locationIdStr || 'default',
          variant_id: variantIdStr,
          batch_id: null,
          passed_quantity: 0,
          failed_quantity: 0,
          updated_at: now,
          source: 'backend',
        });
      }

      // Persist authoritative records to IndexedDB
      await bulkUpsertLiveStocks(records);

      if (isMountedRef.current) {
        setStocks(records);
        const match = locationIdStr
          ? records.find((r) => r.location_id === locationIdStr) || records[0]
          : records[0];
        setStock(match || null);
        setLastUpdated(new Date(now));
      }

      return records[0] || null;
    } catch (err: any) {
      if (isMountedRef.current) {
        setError(err?.message || 'Failed to fetch inventory from backend');
      }
      return null;
    }
  }, [variantIdStr, locationIdStr]);

  // 3. Strategy-based fetch execution
  const fetchStock = useCallback(
    async (overrideOptions?: { forceBackend?: boolean }): Promise<LiveInventoryRecord | null> => {
      const shouldForceBackend = overrideOptions?.forceBackend ?? forceBackend;

      if (!shouldForceBackend && fetchStrategy === 'cache-first') {
        const cached = await loadFromIndexedDB();
        if (cached) return cached;
      }

      if (!shouldForceBackend && fetchStrategy === 'stale-while-revalidate') {
        // Immediately load cache in background
        loadFromIndexedDB();
      }

      setLoading(true);
      try {
        return await fetchFromBackend();
      } finally {
        if (isMountedRef.current) {
          setLoading(false);
        }
      }
    },
    [forceBackend, fetchStrategy, loadFromIndexedDB, fetchFromBackend]
  );

  // 4. Refresh Functionality: Purge IndexedDB Cache & Re-sync Authoritative Summary
  const refresh = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      // 1. Wipe IndexedDB store
      await clearLiveInventoryCache();
      // 2. Notify cross-tab peers
      notifyCacheCleared();
      // 3. Re-query backend summary tables
      await fetchFromBackend();
    } catch (err: any) {
      if (isMountedRef.current) {
        setError(err?.message || 'Failed to refresh live inventory');
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [fetchFromBackend]);

  // Initial mount trigger
  useEffect(() => {
    isMountedRef.current = true;
    if (variantIdStr) {
      fetchStock();
    }
    return () => {
      isMountedRef.current = false;
    };
  }, [variantIdStr, locationIdStr, batchId, fetchStock]);

  // 5. SSE & Cross-Tab Broadcast Subscription
  useEffect(() => {
    if (!autoSubscribeSSE) return;

    // Track connection state
    const unsubscribeStatus = subscribeConnectionStatus((connected) => {
      if (isMountedRef.current) {
        setIsLive(connected);
      }
    });

    let debounceTimer: any = null;

    // Handle real-time stock updates
    const unsubscribeStock = subscribeStockUpdate((delta) => {
      if (!isMountedRef.current) return;

      // Check if global invalidation
      if (delta.variant_id === '__ALL__') {
        fetchStock({ forceBackend: true });
        return;
      }

      // If this update matches our active variantId
      if (variantIdStr && String(delta.variant_id) === variantIdStr) {
        setLastUpdated(new Date(delta.updated_at));

        // Optimistically update matching location
        if (!locationIdStr || delta.location_id === locationIdStr) {
          setStock(delta);
        }

        // Debounced authoritative backend re-fetch for multi-location & multi-bin accuracy
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          if (isMountedRef.current) {
            fetchStock({ forceBackend: true });
          }
        }, 150);
      }
    });

    return () => {
      clearTimeout(debounceTimer);
      unsubscribeStatus();
      unsubscribeStock();
    };
  }, [autoSubscribeSSE, variantIdStr, locationIdStr, fetchStock]);

  return {
    stock,
    stocks,
    loading,
    isLive,
    lastUpdated,
    error,
    fetchStock,
    refresh,
  };
}

