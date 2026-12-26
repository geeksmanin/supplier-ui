/**
 * IndexedDB Cart Engine with In-Memory Reactive Cache and Multi-Tab Broadcasting
 * Managed by @geeksman/sales
 */

export interface CustomerCartItem {
  id: string; // Primary key (variant_id or product_id)
  product_id: string;
  variant_id?: string;
  name: string;
  sku?: string;
  price: number;
  uom?: string;
  image_url?: string;
  quantity: number;
  updated_at?: string;
}

const DB_NAME = 'GeeksmanCustomerCart';
const DB_VERSION = 1;
const STORE_NAME = 'cart_items';
const STORAGE_FALLBACK_KEY = 'customer_order_cart';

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

// In-Memory synchronous cache for sub-millisecond 0ms UI reactivity
let memoryCache: CustomerCartItem[] = [];
let isInitialized = false;

// Subscribers for in-memory reactive updates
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

// Lazy init — called before first cart operation or on module entry in browser
function _lazyInit(): void {
  if (typeof window === 'undefined') return;
  // Seed memory cache from localStorage so first render is instant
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

// BroadcastChannel listener is now registered inside ensureBroadcastChannel() above

function openCartDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB not supported'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/**
 * Loads all items from IndexedDB. If DB is empty but localStorage has legacy items,
 * migrates them automatically into IndexedDB.
 */
export async function initCartDB(): Promise<CustomerCartItem[]> {
  _lazyInit(); // Ensure localStorage seed & BroadcastChannel are ready before async open
  if (isInitialized) return memoryCache;
  try {
    const db = await openCartDB();
    const items = await new Promise<CustomerCartItem[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });

    if (items.length > 0) {
      memoryCache = items;
      notifySubscribers(items, false);
    } else if (memoryCache.length > 0) {
      // Migrate legacy localStorage items into IndexedDB
      await setAllCartItemsDB(memoryCache);
    }
    isInitialized = true;
    return memoryCache;
  } catch (err) {
    console.warn('IndexedDB cart init failed, relying on localStorage fallback:', err);
    isInitialized = true;
    return memoryCache;
  }
}

// Auto-run lazy init + async IndexedDB warm-up after all module bindings are settled
if (typeof window !== 'undefined') {
  // Use setTimeout(0) to guarantee all module-level `const`/`let` bindings are
  // initialized before we run side effects — prevents TDZ crashes in bundled output.
  setTimeout(() => {
    _lazyInit();
    initCartDB().catch(() => {});
  }, 0);
}

export async function setAllCartItemsDB(items: CustomerCartItem[]): Promise<void> {
  notifySubscribers(items, true);
  try {
    const db = await openCartDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.clear();
      for (const it of items) {
        store.put(it);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('Failed to write all items to IndexedDB cart:', err);
  }
}

/**
 * Returns current items synchronously from memory cache (0ms latency).
 * Ensures lazy init has run so localStorage seed is available immediately.
 */
export function getCartItemsSync(): CustomerCartItem[] {
  _lazyInit();
  return memoryCache;
}

/**
 * Adds an item to the cart or increments its quantity.
 */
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

/**
 * Sets the exact quantity for an item. If qty <= 0, removes the item.
 */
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

/**
 * Removes an item from the cart.
 */
export async function removeFromCartDB(idOrProductId: string): Promise<CustomerCartItem[]> {
  return updateCartQtyDB(idOrProductId, 0);
}

/**
 * Clears the entire cart.
 */
export async function clearCartDB(): Promise<void> {
  await setAllCartItemsDB([]);
}

/**
 * Subscribes to live cart state changes.
 */
export function subscribeToCart(cb: CartSubscriber): () => void {
  subscribers.add(cb);
  return () => {
    subscribers.delete(cb);
  };
}
