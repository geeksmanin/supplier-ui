/**
 * Inventory Stock Request Queue & Event Bus Coordinator
 *
 * Coordinates asynchronous, non-blocking inventory inquiries across the ERP monorepo.
 * External modules (POS, FastVoucher, Sales, Catalogue) dispatch:
 *   - CustomEvent('inventory_stock_request', { detail: { variant_id, location_id, warehouse_id } })
 *
 * This coordinator:
 *   1. Intercepts the request.
 *   2. Checks memoryCache and local IndexedDB. If present (< TTL), synchronously emits 'inventory_stock_updated'.
 *   3. If absent or stale, queues the variant_id into a micro-batch (debounced 25ms).
 *   4. Queries /inventory/stock-ledgers/summary in a single batched network call.
 *   5. Saves to memoryCache & IndexedDB.
 *   6. Broadcasts 'inventory_stock_updated' for each resolved item.
 */

import { apiClient, getActiveTenant } from '@geeksman/core-ui';
import {
  LiveInventoryRecord,
  getLiveStock,
  bulkUpsertLiveStocks,
  buildLiveStockKey,
} from './inventoryIndexedDB';
import {
  handleStockDelta,
  INVENTORY_STOCK_UPDATED_EVENT,
} from './inventorySSEClient';
import {
  fetchStockSummary,
  fetchStocksList,
  fetchStockBreakdown,
} from '../hooks/useInventoryStock';

export const INVENTORY_STOCK_REQUEST_EVENT = 'inventory_stock_request';
export const INVENTORY_BATCH_REQUEST_EVENT = 'inventory_batch_request';
export const INVENTORY_BATCH_UPDATED_EVENT = 'inventory_batch_updated';
export const INVENTORY_SERIAL_REQUEST_EVENT = 'inventory_serial_request';
export const INVENTORY_SERIAL_UPDATED_EVENT = 'inventory_serial_updated';

export interface InventoryStockRequestDetail {
  variant_id: string | number;
  location_id?: string;
  warehouse_id?: string;
  forceBackend?: boolean;
}

export interface InventoryBatchRequestDetail {
  variant_id: string | number;
  location_id?: string;
  warehouse_id?: string;
  forceBackend?: boolean;
}

export interface InventorySerialRequestDetail {
  variant_id: string | number;
  batch_code?: string;
  location_id?: string;
  warehouse_id?: string;
  forceBackend?: boolean;
}

interface QueuedItem {
  variant_id: string;
  location_id: string;
}

const memoryStockCache = new Map<string, { available: number; damaged: number; timestamp: number }>();
const memoryBatchCache = new Map<string, { batches: any[]; timestamp: number }>();
const memorySerialCache = new Map<string, { serials: any[]; timestamp: number }>();

const pendingStockQueue = new Map<string, QueuedItem>();
let stockQueueTimer: any = null;

const pendingBatchQueue = new Map<string, { variant_id: string; location_id?: string }>();
let batchQueueTimer: any = null;

const pendingSerialQueue = new Map<string, InventorySerialRequestDetail>();
let serialQueueTimer: any = null;

let isQueueCoordinatorInitialized = false;

/**
 * Dispatches an inventory stock request from any component or module
 */
export function dispatchInventoryStockRequest(detail: InventoryStockRequestDetail): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(INVENTORY_STOCK_REQUEST_EVENT, { detail }));
}

/**
 * Dispatches a batch inquiry request from any component or module
 */
export function dispatchInventoryBatchRequest(detail: InventoryBatchRequestDetail): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(INVENTORY_BATCH_REQUEST_EVENT, { detail }));
}

/**
 * Dispatches an available serial unit inquiry from any component or module
 */
export function dispatchInventorySerialRequest(detail: InventorySerialRequestDetail): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(INVENTORY_SERIAL_REQUEST_EVENT, { detail }));
}

export interface SerialUnitLookupMatch {
  id?: number;
  barcode: string;
  variant_id: string;
  sku_code?: string;
  batch_code?: string;
  location_id?: string;
  status: string;
}

/**
 * Resolves an AVAILABLE serial unit directly by its scanned barcode.
 */
export async function lookupAvailableSerialUnit(
  barcode: string,
  locationId?: string
): Promise<SerialUnitLookupMatch | null> {
  const clean = String(barcode || '').trim();
  if (!clean) return null;
  try {
    const params: Record<string, any> = {
      search: clean,
      status: 'AVAILABLE',
      limit: 20,
    };
    if (locationId) params.location_id = locationId;
    const res = await requestInventoryEndpoint<any>(['inventory', 'serials'], { params }).catch(() => null);
    const list = Array.isArray(res?.data?.data?.serials)
      ? res.data.data.serials
      : Array.isArray(res?.data?.data)
      ? res.data.data
      : [];
    const targetLower = clean.toLowerCase();
    const match = list.find((s: any) => String(s?.barcode || s?.serial_no || '').trim().toLowerCase() === targetLower);
    if (!match) return null;
    return {
      id: match.id ? Number(match.id) : undefined,
      barcode: String(match.barcode || match.serial_no || clean),
      variant_id: String(match.variant_id || ''),
      sku_code: match.sku_code || '',
      batch_code: match.batch_code || '',
      location_id: match.location_id || locationId || '',
      status: match.status || 'AVAILABLE',
    };
  } catch {
    return null;
  }
}

/**
 * Subscribes to stock updates for a given variant
 */
export function subscribeVariantStock(
  variantId: string | number,
  callback: (stock: { available_quantity: number; damaged_quantity: number; location_id: string }) => void
): () => void {
  if (typeof window === 'undefined') return () => {};

  const vIdStr = String(variantId);
  const handler = (e: any) => {
    const detail = e?.detail;
    if (detail && String(detail.variant_id) === vIdStr) {
      callback({
        available_quantity: Number(detail.passed_quantity ?? detail.available_quantity ?? 0),
        damaged_quantity: Number(detail.failed_quantity ?? detail.damaged_quantity ?? 0),
        location_id: detail.location_id || '',
      });
    }
  };

  window.addEventListener(INVENTORY_STOCK_UPDATED_EVENT, handler);
  return () => {
    window.removeEventListener(INVENTORY_STOCK_UPDATED_EVENT, handler);
  };
}

/**
 * Subscribes to batch updates for a given variant
 */
export function subscribeVariantBatches(
  variantId: string | number,
  callback: (batches: any[]) => void
): () => void {
  if (typeof window === 'undefined') return () => {};

  const vIdStr = String(variantId);
  const handler = (e: any) => {
    const detail = e?.detail;
    if (detail && String(detail.variant_id) === vIdStr) {
      callback(Array.isArray(detail.batches) ? detail.batches : []);
    }
  };

  window.addEventListener(INVENTORY_BATCH_UPDATED_EVENT, handler);
  return () => {
    window.removeEventListener(INVENTORY_BATCH_UPDATED_EVENT, handler);
  };
}

export interface BatchLookupMatch {
  batch_id: number;
  batch_code: string;
  batch_display_name?: string;
  variant_id: string;
  variant_name: string;
  product_name?: string;
  sku_code?: string;
  hsn?: string;
  unit?: string;
  sale_price: number;
  mrp: number;
  is_price_tax_inclusive?: boolean;
  is_batch_tracking_enabled?: boolean;
  is_serial_tracking_enabled?: boolean;
  is_expiry_enabled?: boolean;
  allow_negative_stock?: boolean;
  image_paths?: string[];
  expiry_date?: string;
  available_stock: number;
  location_id?: string;
}

export async function lookupAvailableBatches(params: {
  search: string;
  location_id?: string;
  include_child_locations?: boolean;
  only_positive?: boolean;
  limit?: number;
}): Promise<BatchLookupMatch[]> {
  const cleanSearch = (params.search || '').trim();
  if (!cleanSearch) return [];
  try {
    const query: Record<string, any> = {
      search: cleanSearch,
      include_child_locations: params.include_child_locations !== false ? 'true' : 'false',
      only_positive: params.only_positive !== false ? 'true' : 'false',
      limit: params.limit || 20,
    };
    if (params.location_id && params.location_id !== 'default') {
      query.location_id = params.location_id;
    }
    const res = await requestInventoryEndpoint<any>(['inventory', 'batches', 'lookup'], {
      params: query,
    }).catch(() => null);
    const list = res?.data?.data;
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

/**
 * Flushes queued variant stock requests in batched warehouse-scoped network calls
 */
async function flushStockQueue(): Promise<void> {
  if (pendingStockQueue.size === 0) return;

  const queueItems = Array.from(pendingStockQueue.values());
  pendingStockQueue.clear();

  try {
    const tenantCode = getActiveTenant();
    const byLocation = new Map<string, QueuedItem[]>();
    for (const item of queueItems) {
      const locKey = item.location_id || 'default';
      const arr = byLocation.get(locKey) || [];
      arr.push(item);
      byLocation.set(locKey, arr);
    }

    const now = Date.now();
    const recordsToPersist: LiveInventoryRecord[] = [];

    for (const [locKey, itemsForLoc] of byLocation.entries()) {
      const hasWarehouse = Boolean(locKey && locKey !== 'default');
      const uniqueVariantIds = Array.from(new Set(itemsForLoc.map((i) => i.variant_id).filter(Boolean)));
      const summaryParams: Record<string, any> = { category: 'LOCATIONS' };
      const listParams: Record<string, any> = { limit: 1000 };
      if (uniqueVariantIds.length > 0) {
        summaryParams.variant_ids = uniqueVariantIds.join(',');
      }
      if (hasWarehouse) {
        summaryParams.location_id = locKey;
        summaryParams.include_child_locations = 'true';
        listParams.location_id = locKey;
      }

      const [resSummary, resStocks] = await Promise.all([
        fetchStockSummary(summaryParams),
        fetchStocksList(listParams),
      ]);

      const summaries = Array.isArray(resSummary?.data?.data) ? resSummary.data.data : [];
      const stockMap: Record<string, number> = {};

      for (const s of summaries) {
        const vId = String(s.variant_id || s.item_id || '');
        if (vId) {
          stockMap[vId] = (stockMap[vId] || 0) + Number(s.net_balance || 0);
        }
      }

      const legacyStocks = Array.isArray(resStocks?.data?.data) ? resStocks.data.data : [];
      for (const ls of legacyStocks) {
        const vId = String(ls.variant_id || ls.inventory_item_id || '');
        if (vId && stockMap[vId] === undefined) {
          stockMap[vId] = Number(ls.available_quantity ?? ls.current_stock ?? 0);
        }
      }

      if (!hasWarehouse) {
        const zeroOrMissing = itemsForLoc.filter((it) => !stockMap[it.variant_id] || stockMap[it.variant_id] === 0);
        if (zeroOrMissing.length > 0 && zeroOrMissing.length <= 15) {
          await Promise.all(
            zeroOrMissing.map(async (it) => {
              try {
                const bd = await fetchStockBreakdown(it.variant_id);
                if (bd && Number(bd.total_stock) > 0) {
                  stockMap[it.variant_id] = Number(bd.total_stock);
                }
              } catch {}
            })
          );
        }
      }

      for (const item of itemsForLoc) {
        const liveStock = stockMap[item.variant_id] !== undefined ? stockMap[item.variant_id] : 0;
        const cacheKey = `${item.location_id}:${item.variant_id}`;
        memoryStockCache.set(cacheKey, { available: liveStock, damaged: 0, timestamp: now });

        const record: LiveInventoryRecord = {
          tenant_code: tenantCode,
          location_id: item.location_id,
          variant_id: item.variant_id,
          passed_quantity: liveStock,
          failed_quantity: 0,
          updated_at: now,
          source: 'backend',
        };
        recordsToPersist.push(record);

        handleStockDelta(record, false);
      }
    }

    if (recordsToPersist.length > 0) {
      bulkUpsertLiveStocks(recordsToPersist).catch((e) =>
        console.warn('[InventoryQueue] bulk upsert IDB error:', e)
      );
    }
  } catch (err) {
    console.warn('[InventoryQueue] Batch stock flush error:', err);
  }
}

export const requestInventoryEndpoint = <T = any>(
  pathSegments: string[],
  config?: any
): Promise<T> => {
  const url = '/' + pathSegments.join('/');
  return (apiClient as any).get(url, config);
};

export async function fetchInventorySettings(): Promise<any> {
  const res = await requestInventoryEndpoint<any>(['inventory', 'settings']);
  return res?.data?.data || res?.data || null;
}

/**
 * Flushes queued variant batch requests via the physical Stock Ledger Summary (FEFO sorted)
 */
async function flushBatchQueue(): Promise<void> {
  if (pendingBatchQueue.size === 0) return;

  const entries = Array.from(pendingBatchQueue.entries());
  pendingBatchQueue.clear();

  for (const [cacheKey, reqDetail] of entries) {
    const vId = reqDetail.variant_id;
    try {
      const params: Record<string, any> = {
        category: 'LOCATIONS',
        target: 'LOCATION_BIN',
        only_positive: 'true',
        variant_id: vId,
        limit: 50,
      };
      if (reqDetail.location_id && reqDetail.location_id !== 'default') {
        params.location_id = reqDetail.location_id;
        params.include_child_locations = 'true';
      }

      const res = await requestInventoryEndpoint<any>(['inventory', 'stock-ledgers', 'summary'], {
        params,
      }).catch(() => null);

      const rawRows = Array.isArray(res?.data?.data?.rows)
        ? res.data.data.rows
        : Array.isArray(res?.data?.data)
        ? res.data.data
        : [];
      const batches = rawRows
        .filter((r: any) => Number(r.net_balance ?? r.available_quantity ?? 0) > 0)
        .map((r: any) => ({
          batch_id: r.batch_id || 0,
          batch_code: r.batch_code || 'DEFAULT',
          expiry_date: r.expiry_date || '',
          mrp: Number(r.mrp || 0),
          location_id: r.account_code || r.location_id || '',
          available_quantity: Number(r.net_balance ?? r.available_quantity ?? 0),
          purchase_invoice_id: r.purchase_invoice_id,
          purchase_invoice_number: r.purchase_invoice_number,
          supplier_name: r.supplier_name,
        }))
        .sort((a: any, b: any) => {
          if (!a.expiry_date) return 1;
          if (!b.expiry_date) return -1;
          return new Date(a.expiry_date).getTime() - new Date(b.expiry_date).getTime();
        });

      memoryBatchCache.set(cacheKey, { batches, timestamp: Date.now() });

      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent(INVENTORY_BATCH_UPDATED_EVENT, {
            detail: {
              variant_id: vId,
              location_id: reqDetail.location_id,
              batches,
            },
          })
        );
      }
    } catch (err) {
      console.warn(`[InventoryQueue] Batch fetch failed for variant ${vId}:`, err);
    }
  }
}

/**
 * Flushes queued available serial unit requests
 */
async function flushSerialQueue(): Promise<void> {
  if (pendingSerialQueue.size === 0) return;

  const entries = Array.from(pendingSerialQueue.entries());
  pendingSerialQueue.clear();

  for (const [cacheKey, reqDetail] of entries) {
    const vId = String(reqDetail.variant_id);
    try {
      const params: Record<string, any> = {
        variant_id: vId,
        status: 'AVAILABLE',
        limit: 200,
      };
      if (reqDetail.batch_code) params.batch_code = reqDetail.batch_code;
      const loc = reqDetail.location_id || reqDetail.warehouse_id;
      if (loc) params.location_id = loc;

      const res = await requestInventoryEndpoint<any>(['inventory', 'serials'], {
        params,
      }).catch(() => null);

      const rawSerials = Array.isArray(res?.data?.data?.serials)
        ? res.data.data.serials
        : Array.isArray(res?.data?.data)
        ? res.data.data
        : [];
      const serials = rawSerials.map((s: any) => ({
        id: s.id,
        barcode: s.barcode || s.serial_no || '',
        serial_no: s.barcode || s.serial_no || '',
        batch_code: s.batch_code || '',
        location_id: s.location_id || '',
        status: s.status || 'AVAILABLE',
      }));

      memorySerialCache.set(cacheKey, { serials, timestamp: Date.now() });

      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent(INVENTORY_SERIAL_UPDATED_EVENT, {
            detail: {
              variant_id: vId,
              batch_code: reqDetail.batch_code,
              location_id: loc,
              serials,
            },
          })
        );
      }
    } catch (err) {
      console.warn(`[InventoryQueue] Serial fetch failed for variant ${vId}:`, err);
    }
  }
}

/**
 * Initializes the global event listener for inventory stock, batch, and serial requests
 */
export function initInventoryStockQueue(): void {
  if (typeof window === 'undefined' || isQueueCoordinatorInitialized) return;
  isQueueCoordinatorInitialized = true;

  // 1. Listen for stock requests
  window.addEventListener(INVENTORY_STOCK_REQUEST_EVENT, async (e: any) => {
    const detail: InventoryStockRequestDetail = e?.detail;
    if (!detail || !detail.variant_id) return;

    const vId = String(detail.variant_id);
    const locId = detail.location_id || detail.warehouse_id || 'default';
    const cacheKey = `${locId}:${vId}`;
    const now = Date.now();

    // 1. Check memory cache (< 15s) for instant response without server spam
    if (!detail.forceBackend) {
      const cached = memoryStockCache.get(cacheKey);
      if (cached && now - cached.timestamp < 15000) {
        handleStockDelta(
          {
            variant_id: vId,
            location_id: locId,
            passed_quantity: cached.available,
            failed_quantity: cached.damaged,
            timestamp: cached.timestamp,
          },
          false
        );
        return;
      }

      // 2. Check IndexedDB for immediate optimistic hydration (stale-while-revalidate)
      // Emits cached value immediately so UI has 0ms perceived lag, then proceeds to network
      try {
        const idbRecord = await getLiveStock(getActiveTenant(), locId, vId);
        if (idbRecord) {
          handleStockDelta(idbRecord, false);
        }
      } catch {}
    }

    // Add to micro-batch queue for authoritative server revalidation
    pendingStockQueue.set(cacheKey, { variant_id: vId, location_id: locId });
    if (stockQueueTimer) clearTimeout(stockQueueTimer);
    stockQueueTimer = setTimeout(flushStockQueue, 25);
  });

  // 2. Listen for batch requests
  window.addEventListener(INVENTORY_BATCH_REQUEST_EVENT, async (e: any) => {
    const detail: InventoryBatchRequestDetail = e?.detail;
    if (!detail || !detail.variant_id) return;

    const vId = String(detail.variant_id);
    const locId = detail.location_id || detail.warehouse_id || '';
    const cacheKey = `${locId || 'all'}:${vId}`;
    const now = Date.now();

    const cached = !detail.forceBackend ? memoryBatchCache.get(cacheKey) : undefined;
    if (cached && now - cached.timestamp < 30000) {
      window.dispatchEvent(
        new CustomEvent(INVENTORY_BATCH_UPDATED_EVENT, {
          detail: {
            variant_id: vId,
            location_id: locId || undefined,
            batches: cached.batches,
          },
        })
      );
      return;
    }

    pendingBatchQueue.set(cacheKey, { variant_id: vId, location_id: locId || undefined });
    if (batchQueueTimer) clearTimeout(batchQueueTimer);
    batchQueueTimer = setTimeout(flushBatchQueue, 25);
  });

  // 3. Listen for available serial requests
  window.addEventListener(INVENTORY_SERIAL_REQUEST_EVENT, async (e: any) => {
    const detail: InventorySerialRequestDetail = e?.detail;
    if (!detail || !detail.variant_id) return;

    const vId = String(detail.variant_id);
    const loc = detail.location_id || detail.warehouse_id || '';
    const batch = detail.batch_code || '';
    const cacheKey = `${loc}:${batch}:${vId}`;
    const now = Date.now();

    const cached = !detail.forceBackend ? memorySerialCache.get(cacheKey) : undefined;
    if (cached && now - cached.timestamp < 15000) {
      window.dispatchEvent(
        new CustomEvent(INVENTORY_SERIAL_UPDATED_EVENT, {
          detail: {
            variant_id: vId,
            batch_code: batch || undefined,
            location_id: loc || undefined,
            serials: cached.serials,
          },
        })
      );
      return;
    }

    pendingSerialQueue.set(cacheKey, detail);
    if (serialQueueTimer) clearTimeout(serialQueueTimer);
    serialQueueTimer = setTimeout(flushSerialQueue, 25);
  });
}
