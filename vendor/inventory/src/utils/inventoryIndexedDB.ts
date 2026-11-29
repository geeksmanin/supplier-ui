/**
 * Local-First IndexedDB Storage for Real-Time Live Inventory
 * Database: geeksman_inventory_db
 * Store: live_stocks
 */

export interface LiveInventoryRecord {
  key?: string; // Composite key: `${tenant_code}:${location_id}:${variant_id}:${batch_id ?? '_DEFAULT_'}`
  tenant_code: string;
  location_id: string;
  variant_id: string;
  batch_id?: number | null;
  batch_code?: string;
  passed_quantity: number; // available quantity
  failed_quantity: number; // damaged quantity
  updated_at: number; // unix epoch ms
  source: 'sse' | 'backend';
}

const DB_NAME = 'geeksman_inventory_db';
const DB_VERSION = 1;
const STORE_NAME = 'live_stocks';

export function buildLiveStockKey(
  tenantCode: string,
  locationId: string,
  variantId: string,
  batchId?: number | null
): string {
  const t = tenantCode || 'default';
  const l = locationId || 'default';
  const v = variantId || 'default';
  const b = batchId !== undefined && batchId !== null ? String(batchId) : '_DEFAULT_';
  return `${t}:${l}:${v}:${b}`;
}

let dbPromise: Promise<IDBDatabase> | null = null;

export function openInventoryDB(): Promise<IDBDatabase> {
  if (typeof window === 'undefined' || !window.indexedDB) {
    return Promise.reject(new Error('IndexedDB is not supported in this environment'));
  }

  if (dbPromise) {
    return dbPromise;
  }

  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'key' });
        store.createIndex('by_variant', 'variant_id', { unique: false });
        store.createIndex('by_location', 'location_id', { unique: false });
        store.createIndex('by_tenant', 'tenant_code', { unique: false });
        store.createIndex('by_updated_at', 'updated_at', { unique: false });
      }
    };

    request.onsuccess = (event: Event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };

    request.onerror = (event: Event) => {
      dbPromise = null;
      reject((event.target as IDBOpenDBRequest).error || new Error('Failed to open inventory IndexedDB'));
    };
  });

  return dbPromise;
}

/**
 * Upserts a single live inventory record into IndexedDB.
 */
export async function upsertLiveStock(record: LiveInventoryRecord): Promise<void> {
  const db = await openInventoryDB();
  const key = record.key || buildLiveStockKey(record.tenant_code, record.location_id, record.variant_id, record.batch_id);
  const entry: LiveInventoryRecord = {
    ...record,
    key,
    updated_at: record.updated_at || Date.now(),
  };

  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(entry);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to put live stock record'));
  });
}

/**
 * Bulk upserts multiple live inventory records into IndexedDB within a single transaction.
 */
export async function bulkUpsertLiveStocks(records: LiveInventoryRecord[]): Promise<void> {
  if (!records || records.length === 0) return;
  const db = await openInventoryDB();

  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);

    for (const record of records) {
      const key = record.key || buildLiveStockKey(record.tenant_code, record.location_id, record.variant_id, record.batch_id);
      store.put({
        ...record,
        key,
        updated_at: record.updated_at || Date.now(),
      });
    }

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Bulk upsert transaction failed'));
  });
}

/**
 * Retrieves a live inventory record by its compound attributes.
 */
export async function getLiveStock(
  tenantCode: string,
  locationId: string,
  variantId: string,
  batchId?: number | null
): Promise<LiveInventoryRecord | null> {
  const db = await openInventoryDB();
  const key = buildLiveStockKey(tenantCode, locationId, variantId, batchId);

  return new Promise<LiveInventoryRecord | null>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(key);

    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error || new Error('Failed to get live stock record'));
  });
}

/**
 * Retrieves all live inventory records for a specific variant (optionally filtered by location).
 */
export async function getLiveStocksByVariant(
  tenantCode: string,
  variantId: string,
  locationId?: string
): Promise<LiveInventoryRecord[]> {
  const db = await openInventoryDB();

  return new Promise<LiveInventoryRecord[]>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const index = store.index('by_variant');
    const req = index.getAll(IDBKeyRange.only(String(variantId)));

    req.onsuccess = () => {
      const all: LiveInventoryRecord[] = req.result || [];
      const filtered = all.filter((r) => {
        if (tenantCode && r.tenant_code !== tenantCode) return false;
        if (locationId && r.location_id !== locationId) return false;
        return true;
      });
      resolve(filtered);
    };
    req.onerror = () => reject(req.error || new Error('Failed to query live stocks by variant'));
  });
}

/**
 * Completely clears the live_stocks IndexedDB store.
 * Used during manual refresh or re-sync to ensure stale local records are wiped.
 */
export async function clearLiveInventoryCache(): Promise<void> {
  const db = await openInventoryDB();

  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.clear();

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to clear live inventory store'));
  });
}

