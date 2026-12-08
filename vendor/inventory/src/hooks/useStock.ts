import { useState, useCallback, useEffect, useRef } from 'react';
import type { InventoryStockUpdatedDetail } from '@geeksman/core-ui';
import { fetchStocksList } from './useInventoryStock';

export interface StockLevel {
  warehouse_id?: string | number;
  location_id?: string;
  variant_id: string | number;
  available_quantity: number;
  on_hand_quantity?: number;
  reserved_quantity?: number;
  damaged_quantity?: number;
  last_updated?: string;
}

export interface UseStockOptions {
  warehouseId?: string | number;
  locationId?: string;
  ttlMs?: number; // Default 30s
}

// Module-level singleton cache for cross-view state sharing (Rule 15)
const stockCacheMap = new Map<string, { data: StockLevel; timestamp: number }>();
const inFlightRequests = new Map<string, Promise<StockLevel | null>>();
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function getCacheKey(variantId: string | number, locationOrWarehouseId?: string | number): string {
  const loc = locationOrWarehouseId ? String(locationOrWarehouseId) : 'default';
  return `${loc}:${variantId}`;
}

export function useStock(options: UseStockOptions = {}) {
  const { warehouseId, locationId, ttlMs = 30000 } = options;
  const activeLocationId = locationId || (warehouseId ? String(warehouseId) : undefined);

  const [, setTick] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    const handleChange = () => {
      if (isMountedRef.current) {
        setTick((prev) => prev + 1);
      }
    };
    listeners.add(handleChange);

    const handleStockUpdatedEvent = (e: CustomEvent<InventoryStockUpdatedDetail>) => {
      if (e?.detail?.variant_id) {
        if (e.detail.variant_id === '__ALL__') {
          stockCacheMap.clear();
        } else {
          const vId = String(e.detail.variant_id);
          const loc = e.detail.location_id ? String(e.detail.location_id) : '';
          if (loc) {
            stockCacheMap.delete(`${loc}:${vId}`);
          }
          stockCacheMap.delete(`default:${vId}`);
        }
        notifyListeners();
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('inventory_stock_updated', handleStockUpdatedEvent as EventListener);
    }

    return () => {
      isMountedRef.current = false;
      listeners.delete(handleChange);
      if (typeof window !== 'undefined') {
        window.removeEventListener('inventory_stock_updated', handleStockUpdatedEvent as EventListener);
      }
    };
  }, []);

  const getCachedStock = useCallback(
    (variantId: string | number, locId?: string | number): StockLevel | null => {
      const key = getCacheKey(variantId, locId || activeLocationId);
      const cached = stockCacheMap.get(key);
      if (cached && Date.now() - cached.timestamp < ttlMs) {
        return cached.data;
      }
      return null;
    },
    [activeLocationId, ttlMs]
  );

  const fetchStock = useCallback(
    async (variantId: string | number, locId?: string | number): Promise<StockLevel | null> => {
      const targetLoc = locId || activeLocationId;
      const key = getCacheKey(variantId, targetLoc);

      // 1. Check TTL cache
      const cached = stockCacheMap.get(key);
      if (cached && Date.now() - cached.timestamp < ttlMs) {
        return cached.data;
      }

      // 2. In-flight request deduplication (Rule 15)
      if (inFlightRequests.has(key)) {
        return inFlightRequests.get(key)!;
      }

      const promise = (async () => {
        try {
          const params: Record<string, any> = {
            variant_id: String(variantId),
            limit: 100,
          };
          if (targetLoc) {
            params.location_id = String(targetLoc);
            params.include_child_locations = 'true';
          }

          const res = await fetchStocksList(params);

          const items: any[] = res?.data?.data || [];
          let stockLevel: StockLevel;

          if (items.length > 0) {
            const totals = items.reduce(
              (acc, row) => ({
                available: acc.available + Number(row.available_quantity ?? 0),
                onHand: acc.onHand + Number(row.on_hand_quantity ?? 0),
                reserved: acc.reserved + Number(row.reserved_quantity ?? 0),
                damaged: acc.damaged + Number(row.damaged_quantity ?? 0),
              }),
              { available: 0, onHand: 0, reserved: 0, damaged: 0 }
            );
            stockLevel = {
              warehouse_id: targetLoc,
              location_id: items[0].location_id,
              variant_id: variantId,
              available_quantity: totals.available,
              on_hand_quantity: totals.onHand,
              reserved_quantity: totals.reserved,
              damaged_quantity: totals.damaged,
              last_updated: new Date().toISOString(),
            };
          } else {
            stockLevel = {
              warehouse_id: targetLoc,
              location_id: targetLoc ? String(targetLoc) : undefined,
              variant_id: variantId,
              available_quantity: 0,
              on_hand_quantity: 0,
              reserved_quantity: 0,
              damaged_quantity: 0,
              last_updated: new Date().toISOString(),
            };
          }

          stockCacheMap.set(key, { data: stockLevel, timestamp: Date.now() });
          notifyListeners();
          return stockLevel;
        } catch (err: any) {
          setError(err?.message || 'Failed to fetch stock level');
          return null;
        } finally {
          inFlightRequests.delete(key);
        }
      })();

      inFlightRequests.set(key, promise);
      return promise;
    },
    [activeLocationId, ttlMs]
  );

  const getStock = useCallback(
    async (variantId: string | number, locId?: string | number): Promise<StockLevel | null> => {
      const cached = getCachedStock(variantId, locId);
      if (cached) return cached;
      setLoading(true);
      try {
        return await fetchStock(variantId, locId);
      } finally {
        if (isMountedRef.current) setLoading(false);
      }
    },
    [getCachedStock, fetchStock]
  );

  const getStocks = useCallback(
    async (variantIds: (string | number)[], locId?: string | number): Promise<Record<string, StockLevel>> => {
      setLoading(true);
      const results: Record<string, StockLevel> = {};
      try {
        const promises = variantIds.map(async (vId) => {
          const stock = await fetchStock(vId, locId);
          if (stock) {
            results[String(vId)] = stock;
          }
        });
        await Promise.all(promises);
        return results;
      } finally {
        if (isMountedRef.current) setLoading(false);
      }
    },
    [fetchStock]
  );

  const invalidateStock = useCallback((variantId: string | number, locId?: string | number) => {
    const key = getCacheKey(variantId, locId || activeLocationId);
    stockCacheMap.delete(key);
    notifyListeners();
  }, [activeLocationId]);

  const invalidateAll = useCallback(() => {
    stockCacheMap.clear();
    notifyListeners();
  }, []);

  return {
    getStock,
    getStocks,
    getCachedStock,
    invalidateStock,
    invalidateAll,
    loading,
    error,
    stockCacheMap,
  };
}
