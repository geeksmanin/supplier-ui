import { useState, useCallback, useEffect, useRef } from 'react';
import { apiClient, getActiveTenant } from '@geeksman/core-ui';
import {
  LiveInventoryRecord,
  getLiveStock,
  getLiveStocksByVariant,
  upsertLiveStock,
  bulkUpsertLiveStocks,
  clearLiveInventoryCache,
  buildLiveStockKey,
} from '../utils/inventoryDB';
import {
  subscribeStockUpdate,
  subscribeConnectionStatus,
  isInventorySSEConnected,
} from '../utils/inventorySSEClient';

export interface StockSummaryRecord {
  variant_id: string | number;
  warehouse_id?: string;
  location_id?: string;
  available_quantity: number;
  storage_quantity: number;
  dock_quantity: number;
  qc_quantity: number;
  reserved_quantity: number;
  damaged_quantity: number;
  batches?: BatchStockDetail[];
  updated_at: number;
}

export interface BatchStockDetail {
  id?: number;
  batch_id?: number | null;
  batch_code: string;
  variant_id: string | number;
  warehouse_id?: string;
  location_id?: string;
  available_quantity: number;
  reserved_quantity?: number;
  damaged_quantity?: number;
  expiry_date?: string;
  manufacture_date?: string;
}

export interface LiveLedgerQueryFilters {
  warehouse_id?: string;
  location_id?: string;
  variant_id?: string | number;
  batch_code?: string;
  from_date?: string;
  to_date?: string;
  include_child_locations?: boolean;
  limit?: number;
  page?: number;
}

export interface LiveLedgerEntry {
  id: string | number;
  voucher_id: string | number;
  voucher_number?: string;
  voucher_type: string;
  variant_id: string | number;
  batch_code?: string;
  warehouse_id?: string;
  location_id?: string;
  quantity: number;
  movement_type: 'IN' | 'OUT' | 'TRANSFER';
  unit_price?: number;
  notes?: string;
  created_at: string;
}

export interface StockBreakdownRecord {
  variant_id: string;
  storage: number;
  gate_entry: number;
  qc_quarantine: number;
  reserved: number;
  damaged: number;
  total_stock: number;
  locations?: Record<string, {
    location_id: string;
    location_name: string;
    role: string;
    balance: number;
    batches?: Array<{
      batch_code: string;
      batch_id?: number | string;
      quantity: number;
    }>;
  }>;
  category_batches?: Record<string, Array<{
    batch_code: string;
    batch_id?: number | string;
    quantity: number;
  }>>;
}

/**
 * fetchStockBreakdown
 * Authoritative 5-location stock breakdown query exported by inventory-ui
 */
export async function fetchStockBreakdown(
  targetVariantId: string | number
): Promise<StockBreakdownRecord | null> {
  const vId = String(targetVariantId);
  if (!vId) return null;

  try {
    // 1. Authoritative double-entry stock breakdown
    const breakdownRes = await apiClient.get('/inventory/stocks/breakdown', {
      params: { variant_id: vId },
    }).catch(() => null);

    const bd = breakdownRes?.data?.data;
    if (bd && (bd.total_stock > 0 || bd.storage > 0)) {
      return {
        variant_id: vId,
        storage: Number(bd.storage || 0),
        gate_entry: Number(bd.gate_entry || 0),
        qc_quarantine: Number(bd.qc_quarantine || 0),
        reserved: Number(bd.reserved || 0),
        damaged: Number(bd.damaged || 0),
        total_stock: Number(bd.total_stock || 0),
        locations: bd.locations || {},
        category_batches: bd.category_batches || {},
      };
    }

    // 2. Direct double-entry ledger summaries inquiry fallback
    const sumRes = await fetchStockSummary({ category: 'LOCATIONS', variant_id: vId });

    const summaries = Array.isArray(sumRes?.data?.data) ? sumRes.data.data : [];
    let storage = 0;
    const catBatches: Record<string, Array<{ batch_code: string; quantity: number }>> = {
      storage: [],
      gate: [],
      qc: [],
      reserved: [],
      damaged: [],
    };

    for (const s of summaries) {
      const net = Number(s.net_balance || 0);
      if (net <= 0) continue;
      storage += net;
      const bCode = s.batch_code || s.batch_display_name || 'DEFAULT';
      catBatches.storage.push({
        batch_code: bCode,
        quantity: net,
      });
    }

    return {
      variant_id: vId,
      storage: Math.max(0, storage),
      gate_entry: 0,
      qc_quarantine: 0,
      reserved: 0,
      damaged: 0,
      total_stock: Math.max(0, storage),
      locations: {},
      category_batches: catBatches,
    };
  } catch (err: any) {
    console.warn('[useInventoryStock] Failed to fetch stock breakdown:', err);
    return null;
  }
}

export async function fetchStockSummary(params: Record<string, any>): Promise<any> {
  const res = await apiClient.get('/inventory/stock-ledgers/summary', { params })
    .catch(() => apiClient.get('/api/v1/inventory/stock-ledgers/summary', { params }))
    .catch(() => null);
  return res;
}

export async function fetchStocksList(params: Record<string, any> = { limit: 1000 }): Promise<any> {
  const res = await apiClient.get('/inventory/stocks', { params })
    .catch(() => apiClient.get('/api/v1/inventory/stocks', { params }))
    .catch(() => null);
  return res;
}

export async function fetchLiveStockLedgers(params: Record<string, any>): Promise<any> {
  const res = await apiClient.get('/inventory/stock-ledgers', { params })
    .catch(() => apiClient.get('/inventory/vouchers/ledgers', { params }))
    .catch(() => null);
  return res;
}

export async function fetchHierarchicalStockBalance(params?: { location_id?: string }): Promise<any> {
  return apiClient.get('/inventory/stocks/hierarchical-balance', { params });
}

export async function fetchInventoryBatches(params: Record<string, any> = { limit: 100 }): Promise<any> {
  return apiClient.get('/inventory/batches', { params });
}

export interface UseInventoryStockOptions {
  warehouseId?: string;
  locationId?: string;
  variantId?: string | number;
  autoSubscribeSSE?: boolean; // default true
  ttlMs?: number; // default 30s
}

// In-memory memory cache for active session fast access
const memoryCache = new Map<string, { data: StockSummaryRecord; timestamp: number }>();
const inFlightRequests = new Map<string, Promise<StockSummaryRecord | null>>();
const subscribers = new Set<() => void>();

function notifySubscribers() {
  subscribers.forEach((cb) => cb());
}

/**
 * useInventoryStock
 * Primary Monorepo Inventory & Stock Management Hook
 *
 * Tier 1: Local-first IndexedDB caching (`geeksman_inventory_db`) + real-time SSE stream ingestion
 * Tier 2: Purely live, zero-cache ledger queries hitting `/inventory/vouchers/ledgers`
 * Batch selector & drilldown support: `fetchBatches`
 */
export function useInventoryStock(options: UseInventoryStockOptions = {}) {
  const {
    warehouseId,
    locationId,
    variantId,
    autoSubscribeSSE = true,
    ttlMs = 30000,
  } = options;

  const [, setTick] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLive, setIsLive] = useState<boolean>(isInventorySSEConnected());
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    const handleChange = () => {
      if (isMountedRef.current) {
        setTick((prev) => prev + 1);
      }
    };
    subscribers.add(handleChange);
    return () => {
      isMountedRef.current = false;
      subscribers.delete(handleChange);
    };
  }, []);

  // Subscribe to real-time SSE updates
  useEffect(() => {
    if (!autoSubscribeSSE) return;

    const unsubSSE = subscribeStockUpdate((payload) => {
      // payload: { tenant_code, variant_id, location_id, passed_quantity, ... }
      if (!payload?.variant_id) return;
      const tCode = payload.tenant_code || getActiveTenant();
      const locId = payload.location_id || 'default';
      const key = `${locId}:${payload.variant_id}`;

      // Update memory cache
      const existing = memoryCache.get(key);
      const passed = Number(payload.passed_quantity ?? 0);
      const failed = Number(payload.failed_quantity ?? 0);
      const now = Date.now();

      const updatedRecord: StockSummaryRecord = {
        variant_id: payload.variant_id,
        location_id: locId,
        available_quantity: passed,
        storage_quantity: passed,
        dock_quantity: existing?.data?.dock_quantity ?? 0,
        qc_quantity: existing?.data?.qc_quantity ?? 0,
        reserved_quantity: existing?.data?.reserved_quantity ?? 0,
        damaged_quantity: failed,
        updated_at: now,
      };

      memoryCache.set(key, { data: updatedRecord, timestamp: now });

      // Upsert into IndexedDB
      upsertLiveStock({
        tenant_code: tCode,
        location_id: locId,
        variant_id: String(payload.variant_id),
        batch_id: payload.batch_id ?? null,
        batch_code: payload.batch_code || '',
        passed_quantity: passed,
        failed_quantity: failed,
        updated_at: now,
        source: 'sse',
      }).catch((e) => console.warn('[useInventoryStock] IDB upsert error:', e));

      notifySubscribers();
    });

    const unsubStatus = subscribeConnectionStatus((status) => {
      if (isMountedRef.current) {
        setIsLive(Boolean(status));
      }
    });

    return () => {
      unsubSSE();
      unsubStatus();
    };
  }, [autoSubscribeSSE]);

  /**
   * getStock
   * Reads stock for a variant.
   * If `forceBackend: true`, skips cache and immediately hits backend.
   * Otherwise returns memory/IndexedDB cached stock and revalidates if stale.
   */
  const getStock = useCallback(
    async (
      targetVariantId: string | number,
      opts?: { warehouseId?: string; locationId?: string; forceBackend?: boolean }
    ): Promise<StockSummaryRecord | null> => {
      const vId = String(targetVariantId);
      const locId = opts?.locationId || locationId || opts?.warehouseId || warehouseId || 'default';
      const key = `${locId}:${vId}`;
      const forceBackend = opts?.forceBackend ?? false;
      const now = Date.now();

      // 1. In-memory check
      if (!forceBackend) {
        const mem = memoryCache.get(key);
        if (mem && now - mem.timestamp < ttlMs) {
          return mem.data;
        }
      }

      // 2. In-flight request deduplication
      if (inFlightRequests.has(key)) {
        return inFlightRequests.get(key)!;
      }

      const fetchPromise = (async (): Promise<StockSummaryRecord | null> => {
        const tenantCode = getActiveTenant();

        // Check IndexedDB if not forcing backend
        if (!forceBackend) {
          try {
            const cached = await getLiveStock(tenantCode, locId, vId);
            if (cached) {
              const summary: StockSummaryRecord = {
                variant_id: vId,
                location_id: locId,
                available_quantity: cached.passed_quantity,
                storage_quantity: cached.passed_quantity,
                dock_quantity: 0,
                qc_quantity: 0,
                reserved_quantity: 0,
                damaged_quantity: cached.failed_quantity,
                updated_at: cached.updated_at,
              };
              memoryCache.set(key, { data: summary, timestamp: cached.updated_at });
              // Return cached immediately, trigger background refresh
              fetchAuthoritativeStock(vId, locId, tenantCode).catch(() => {});
              return summary;
            }
          } catch (e) {
            console.warn('[useInventoryStock] IndexedDB read error:', e);
          }
        }

        // Fetch from backend
        return await fetchAuthoritativeStock(vId, locId, tenantCode);
      })();

      inFlightRequests.set(key, fetchPromise);
      try {
        return await fetchPromise;
      } finally {
        inFlightRequests.delete(key);
      }
    },
    [locationId, warehouseId, ttlMs]
  );

  /**
   * fetchAuthoritativeStock
   * Hits the backend stock endpoints and persists results to IndexedDB and memoryCache
   */
  const fetchAuthoritativeStock = async (
    vId: string,
    locId: string,
    tenantCode: string
  ): Promise<StockSummaryRecord | null> => {
    try {
      const summaryParams: Record<string, any> = {
        category: 'LOCATIONS',
        target: 'LOCATION_BIN',
        variant_id: vId,
        limit: 100,
      };
      const stocksParams: Record<string, any> = { variant_id: vId, limit: 100 };
      if (locId && locId !== 'default') {
        summaryParams.location_id = locId;
        summaryParams.include_child_locations = 'true';
        stocksParams.location_id = locId;
      }

      const [sumRes, stocksRes] = await Promise.all([
        fetchStockSummary(summaryParams),
        fetchStocksList(stocksParams),
      ]);
      const summaryRows: any[] = Array.isArray(sumRes?.data?.data) ? sumRes.data.data : [];
      const items: any[] = summaryRows.length > 0 ? summaryRows : (stocksRes?.data?.data || []);
      const now = Date.now();

      let available = 0;
      let storage = 0;
      let dock = 0;
      let qc = 0;
      let reserved = 0;
      let damaged = 0;

      const recordsToPersist: LiveInventoryRecord[] = [];

      if (items.length > 0) {
        items.forEach((it) => {
          const avail = Number(it.net_balance ?? it.available_quantity ?? it.passed_quantity ?? 0);
          const dam = Number(it.damaged_quantity ?? it.failed_quantity ?? 0);
          available += avail;
          storage += Number(it.storage_quantity ?? avail);
          dock += Number(it.dock_quantity ?? 0);
          qc += Number(it.qc_quantity ?? 0);
          reserved += Number(it.reserved_quantity ?? 0);
          damaged += dam;

          recordsToPersist.push({
            tenant_code: tenantCode,
            location_id: locId,
            variant_id: vId,
            batch_id: it.batch_id ?? null,
            batch_code: it.batch_code || it.batch_number || '',
            passed_quantity: avail,
            failed_quantity: dam,
            updated_at: now,
            source: 'backend',
          });
        });
      } else {
        recordsToPersist.push({
          tenant_code: tenantCode,
          location_id: locId,
          variant_id: vId,
          passed_quantity: 0,
          failed_quantity: 0,
          updated_at: now,
          source: 'backend',
        });
      }

      // Persist to IndexedDB
      await bulkUpsertLiveStocks(recordsToPersist).catch((e) =>
        console.warn('[useInventoryStock] bulk upsert IDB error:', e)
      );

      const summary: StockSummaryRecord = {
        variant_id: vId,
        location_id: locId,
        available_quantity: available,
        storage_quantity: storage,
        dock_quantity: dock,
        qc_quantity: qc,
        reserved_quantity: reserved,
        damaged_quantity: damaged,
        updated_at: now,
      };

      const key = `${locId}:${vId}`;
      memoryCache.set(key, { data: summary, timestamp: now });
      notifySubscribers();
      return summary;
    } catch (err: any) {
      console.warn('[useInventoryStock] Authoritative fetch failed:', err);
      return null;
    }
  };

  /**
   * refreshStock
   * Clears IndexedDB cache and forces authoritative backend re-query
   */
  const refreshStock = useCallback(
    async (targetVariantIds?: (string | number)[]): Promise<void> => {
      setLoading(true);
      try {
        if (!targetVariantIds || targetVariantIds.length === 0) {
          await clearLiveInventoryCache();
          memoryCache.clear();
          notifySubscribers();
          if (variantId) {
            await getStock(variantId, { forceBackend: true });
          }
        } else {
          for (const id of targetVariantIds) {
            await getStock(id, { forceBackend: true });
          }
        }
      } finally {
        if (isMountedRef.current) setLoading(false);
      }
    },
    [variantId, getStock]
  );

  /**
   * fetchBatches
   * Fetches batch-wise stock breakdown for a variant (live)
   */
  const fetchBatches = useCallback(
    async (targetVariantId: string | number, warehouse?: string): Promise<BatchStockDetail[]> => {
      try {
        const params: Record<string, any> = { variant_id: String(targetVariantId), limit: 100 };
        if (warehouse) params.warehouse_id = warehouse;
        const res = await fetchInventoryBatches(params);
        const list = res?.data?.data || [];
        return list.map((b: any) => ({
          id: b.id,
          batch_id: b.id,
          batch_code: b.batch_code || b.batch_number || `BATCH-${b.id}`,
          variant_id: targetVariantId,
          warehouse_id: b.warehouse_id,
          location_id: b.location_id,
          available_quantity: Number(b.available_quantity ?? b.quantity ?? 0),
          reserved_quantity: Number(b.reserved_quantity ?? 0),
          damaged_quantity: Number(b.damaged_quantity ?? 0),
          expiry_date: b.expiry_date,
          manufacture_date: b.manufacture_date,
        }));
      } catch (err: any) {
        console.warn('[useInventoryStock] Failed to fetch batches:', err);
        return [];
      }
    },
    []
  );

  /**
   * fetchLiveLedger
   * Tier 2: Purely live, zero-cache ledger queries directly hitting `/inventory/vouchers/ledgers`
   */
  const fetchLiveLedger = useCallback(
    async (filters: LiveLedgerQueryFilters = {}): Promise<{ entries: LiveLedgerEntry[]; total: number }> => {
      setLoading(true);
      setError(null);
      try {
        const params: Record<string, any> = {
          limit: filters.limit || 50,
          page: filters.page || 1,
        };
        if (filters.warehouse_id) params.warehouse_id = filters.warehouse_id;
        if (filters.location_id) params.location_id = filters.location_id;
        if (filters.variant_id) params.variant_id = String(filters.variant_id);
        if (filters.batch_code) params.batch_code = filters.batch_code;
        if (filters.from_date) params.from_date = filters.from_date;
        if (filters.to_date) params.to_date = filters.to_date;

        if (filters.include_child_locations !== undefined) params.include_child_locations = filters.include_child_locations;

        const res = await fetchLiveStockLedgers(params);
        const list: any[] = res?.data?.data || [];
        const total = res?.data?.total || list.length;

        const entries: LiveLedgerEntry[] = list.map((item: any) => ({
          id: item.id,
          voucher_id: item.voucher_id || item.voucher_header_id,
          voucher_number: item.voucher_number || item.reference_number,
          voucher_type: item.voucher_type || 'STOCK_JOURNAL',
          variant_id: item.variant_id || item.item_id,
          batch_code: item.batch_code,
          warehouse_id: item.warehouse_id,
          location_id: item.location_id,
          quantity: Number(item.quantity || 0),
          movement_type: item.movement_type || (Number(item.quantity || 0) >= 0 ? 'IN' : 'OUT'),
          unit_price: item.unit_price ? Number(item.unit_price) : undefined,
          notes: item.notes || item.narration,
          created_at: item.created_at,
        }));

        return { entries, total };
      } catch (err: any) {
        const msg = err?.response?.data?.error?.message || err?.message || 'Failed to fetch live stock ledger';
        if (isMountedRef.current) setError(msg);
        return { entries: [], total: 0 };
      } finally {
        if (isMountedRef.current) setLoading(false);
      }
    },
    []
  );

  /**
   * fetchStockBreakdown
   * Live 5-location stock breakdown query
   */
  const handleFetchStockBreakdown = useCallback(
    async (targetVariantId: string | number): Promise<StockBreakdownRecord | null> => {
      return fetchStockBreakdown(targetVariantId);
    },
    []
  );

  return {
    isLive,
    loading,
    error,
    getStock,
    refreshStock,
    fetchBatches,
    fetchLiveLedger,
    fetchStockBreakdown: handleFetchStockBreakdown,
  };
}
