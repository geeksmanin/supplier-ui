/**
 * SQLite Cart Engine (UserDB / AppDB) with In-Memory Reactive Cache and Multi-Tab Broadcasting
 * Migrates legacy IndexedDB (`GeeksmanCustomerCart`) on first init and deletes
 * the legacy IndexedDB only after SQLite migration succeeds.
 */
import {
  LocalDB,
  LocalDBFactory,
  deleteLegacyIndexedDB,
  readLegacyIndexedDBStores,
  resolveCurrentUserDB,
} from '@geeksman/core-ui/local-db';
import { registerSalesMigrations } from '../../migrations';

export interface CustomerCartItem {
  id: string; // Primary key (variant_id or product_id)
  product_id: string;
  variant_id?: string;
  name: string;
  sku?: string;
  hsn_code?: string;
  tax_rate?: number;
  price: number;
  uom?: string;
  image_url?: string;
  quantity: number;
  updated_at?: string;
}

const LEGACY_DB_NAME = 'GeeksmanCustomerCart';
const LEGACY_STORE_NAME = 'cart_items';
const STORAGE_FALLBACK_KEY = 'customer_order_cart';

registerSalesMigrations();

function getCartDB(): LocalDB {
  return resolveCurrentUserDB() ?? LocalDBFactory.getAppDB();
}

// Multi-tab broadcast channel — initialized lazily to avoid TDZ in bundler
let broadcastChannel: BroadcastChannel | null = null;
let broadcastChannelReady = false;

function ensureBroadcastChannel(): void {
  if (broadcastChannelReady) return;
  broadcastChannelReady = true;
  if (typeof window === 'undefined' || !('BroadcastChannel' in window)) return;
  try {
    broadcastChannel = new BroadcastChannel('geeksman_customer_cart_channel');
    broadcastChannel.onmessage = (e) => {
      if (e.data?.type === 'CART_UPDATED' && Array.isArray(e.data.items)) {
        memoryCache = e.data.items;
        syncLocalStorageFallback(memoryCache);
        subscribers.forEach((cb) => cb(memoryCache));
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('customer-cart-update', { detail: memoryCache })
          );
        }
      }
    };
  } catch (e) {
    console.warn('BroadcastChannel not available:', e);
  }
}

let memoryCache: CustomerCartItem[] = [];
let isInitialized = false;

type CartSubscriber = (items: CustomerCartItem[]) => void;
const subscribers = new Set<CartSubscriber>();

function readLocalStorageFallback(): CustomerCartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_FALLBACK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((it: any) => ({
      id: String(it.id || it.variant_id || it.product_id),
      product_id: String(it.product_id || it.id),
      variant_id: it.variant_id ? String(it.variant_id) : undefined,
      name: it.name || 'Product',
      sku: it.sku || '',
      price: Number(it.price) || 0,
      uom: it.uom || 'PCS',
      image_url: it.image_url || '',
      quantity: Math.max(1, Number(it.quantity) || 1),
      updated_at: it.updated_at || new Date().toISOString(),
    }));
  } catch {
    return [];
  }
}

function syncLocalStorageFallback(items: CustomerCartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_FALLBACK_KEY, JSON.stringify(items));
  } catch (err) {
    console.warn('Failed to mirror cart to localStorage:', err);
  }
}

function _lazyInit(): void {
  if (typeof window === 'undefined') return;
  if (memoryCache.length === 0) {
    memoryCache = readLocalStorageFallback();
  }
  ensureBroadcastChannel();
}

function notifySubscribers(items: CustomerCartItem[], emitEvent = true): void {
  memoryCache = items;
  syncLocalStorageFallback(items);
  subscribers.forEach((cb) => {
    try {
      cb(items);
    } catch (e) {
      console.error('Cart subscriber error:', e);
    }
  });

  if (emitEvent && typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('customer-cart-update', {
        detail: items,
      })
    );
    if (broadcastChannel) {
      try {
        broadcastChannel.postMessage({ type: 'CART_UPDATED', items });
      } catch (e) {
        console.warn('Failed to post to BroadcastChannel:', e);
      }
    }
  }
}

function rowToCartItem(r: any): CustomerCartItem {
  return {
    id: String(r.id),
    product_id: String(r.product_id),
    variant_id: r.variant_id ? String(r.variant_id) : undefined,
    name: r.name || 'Product',
    sku: r.sku || '',
    price: Number(r.price) || 0,
    uom: r.uom || 'PCS',
    image_url: r.image_url || '',
    quantity: Math.max(1, Number(r.quantity) || 1),
    updated_at: r.updated_at || undefined,
  };
}

/**
 * Loads all items from SQLite. Migrates legacy `GeeksmanCustomerCart` IndexedDB
 * (and `localStorage` if SQLite is empty) on first init, deleting legacy IDB only after
 * SQLite commit succeeds.
 */
export async function initCartDB(): Promise<CustomerCartItem[]> {
  _lazyInit();
  if (isInitialized) return memoryCache;
  try {
    const db = getCartDB();

    // 1. Migrate legacy IndexedDB if present
    const legacy = await readLegacyIndexedDBStores(LEGACY_DB_NAME, [LEGACY_STORE_NAME]);
    const legacyItems = (legacy?.[LEGACY_STORE_NAME] ?? [])
      .map((e) => e.value as CustomerCartItem)
      .filter((it) => Boolean(it?.id));

    if (legacyItems.length > 0) {
      await db.transaction(async (tx) => {
        for (const it of legacyItems) {
          await tx.execute(
            `INSERT OR IGNORE INTO customer_cart_items
              (id, product_id, variant_id, name, sku, price, uom, image_url, quantity, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              String(it.id),
              String(it.product_id || it.id),
              String(it.variant_id || ''),
              it.name || 'Product',
              it.sku || '',
              Number(it.price) || 0,
              it.uom || 'PCS',
              it.image_url || '',
              Math.max(1, Number(it.quantity) || 1),
              it.updated_at || new Date().toISOString(),
            ]
          );
        }
      });
    }
    if (legacy !== null) {
      await deleteLegacyIndexedDB(LEGACY_DB_NAME);
    }

    // 2. Load authoritative items from SQLite
    const rows = await db.query<any>(`SELECT * FROM customer_cart_items`);
    const items = rows.map(rowToCartItem);

    if (items.length > 0) {
      memoryCache = items;
      notifySubscribers(items, false);
    } else if (memoryCache.length > 0) {
      await setAllCartItemsDB(memoryCache);
    }
    isInitialized = true;
    return memoryCache;
  } catch (err) {
    console.warn('SQLite cart init failed, relying on localStorage fallback:', err);
    isInitialized = true;
    return memoryCache;
  }
}

if (typeof window !== 'undefined') {
  setTimeout(() => {
    _lazyInit();
    initCartDB().catch(() => {});
  }, 0);
}

export async function setAllCartItemsDB(items: CustomerCartItem[]): Promise<void> {
  notifySubscribers(items, true);
  try {
    const db = getCartDB();
    await db.transaction(async (tx) => {
      await tx.execute(`DELETE FROM customer_cart_items`);
      for (const it of items) {
        await tx.execute(
          `INSERT OR REPLACE INTO customer_cart_items
            (id, product_id, variant_id, name, sku, price, uom, image_url, quantity, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            String(it.id),
            String(it.product_id || it.id),
            String(it.variant_id || ''),
            it.name || 'Product',
            it.sku || '',
            Number(it.price) || 0,
            it.uom || 'PCS',
            it.image_url || '',
            Math.max(1, Number(it.quantity) || 1),
            it.updated_at || new Date().toISOString(),
          ]
        );
      }
    });
  } catch (err) {
    console.warn('Failed to write all items to SQLite cart:', err);
  }
}

export function getCartItemsSync(): CustomerCartItem[] {
  _lazyInit();
  return memoryCache;
}

export async function addToCartDB(
  item: Omit<CustomerCartItem, 'quantity'>,
  qty = 1
): Promise<CustomerCartItem[]> {
  const current = [...memoryCache];
  const targetId = String(item.id || item.variant_id || item.product_id);
  const existingIdx = current.findIndex(
    (i) =>
      String(i.id) === targetId ||
      (item.variant_id && String(i.variant_id) === String(item.variant_id)) ||
      (!item.variant_id && String(i.product_id) === String(item.product_id))
  );

  if (existingIdx >= 0) {
    current[existingIdx] = {
      ...current[existingIdx],
      quantity: (Number(current[existingIdx].quantity) || 1) + qty,
      image_url: item.image_url || current[existingIdx].image_url,
      price: item.price || current[existingIdx].price,
      updated_at: new Date().toISOString(),
    };
  } else {
    current.push({
      id: targetId,
      product_id: String(item.product_id || targetId),
      variant_id: item.variant_id ? String(item.variant_id) : undefined,
      name: item.name,
      sku: item.sku || '',
      price: Number(item.price) || 0,
      uom: item.uom || 'PCS',
      image_url: item.image_url || '',
      quantity: Math.max(1, qty),
      updated_at: new Date().toISOString(),
    });
  }

  await setAllCartItemsDB(current);
  return current;
}

export async function updateCartQtyDB(
  idOrProductId: string,
  qty: number
): Promise<CustomerCartItem[]> {
  const key = String(idOrProductId);
  let current = [...memoryCache];

  if (qty <= 0) {
    current = current.filter(
      (i) => String(i.id) !== key && String(i.product_id) !== key && String(i.variant_id) !== key
    );
  } else {
    const idx = current.findIndex(
      (i) => String(i.id) === key || String(i.product_id) === key || String(i.variant_id) === key
    );
    if (idx >= 0) {
      current[idx] = {
        ...current[idx],
        quantity: qty,
        updated_at: new Date().toISOString(),
      };
    }
  }

  await setAllCartItemsDB(current);
  return current;
}

export async function removeFromCartDB(idOrProductId: string): Promise<CustomerCartItem[]> {
  return updateCartQtyDB(idOrProductId, 0);
}

export async function clearCartDB(): Promise<void> {
  await setAllCartItemsDB([]);
}

export function subscribeToCart(cb: CartSubscriber): () => void {
  subscribers.add(cb);
  return () => {
    subscribers.delete(cb);
  };
}
