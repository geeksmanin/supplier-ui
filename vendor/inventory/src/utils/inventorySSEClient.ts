/**
 * Real-Time Live Inventory Stream Client
 * Integrates directly with the battle-tested notification stream (/api/v1/notification/stream).
 * Listens for 'notification_received' events, dumps stock updates directly into IndexedDB,
 * and broadcasts reactive updates to in-memory listeners and browser tabs with zero page reloads.
 */

import { registerNotificationConsumer } from '@geeksman/core-ui';
import { upsertLiveStock, LiveInventoryRecord } from './inventoryDB';

export type StockUpdateListener = (delta: LiveInventoryRecord) => void;
export type ConnectionStatusListener = (isConnected: boolean) => void;

let broadcastChannel: BroadcastChannel | null = null;
let isConnected = false;
let isListenerInitialized = false;

const stockListeners = new Set<StockUpdateListener>();
const statusListeners = new Set<ConnectionStatusListener>();

export const INVENTORY_STOCK_UPDATED_EVENT = 'inventory_stock_updated';
export const INVENTORY_BROADCAST_CHANNEL = 'geeksman_live_inventory';

function getAuthToken(): string {
  if (typeof window === 'undefined') return '';
  return (
    localStorage.getItem('token') ||
    localStorage.getItem('access_token') ||
    localStorage.getItem('staff_token') ||
    localStorage.getItem('erp_user_token') ||
    ''
  );
}

function setConnectedStatus(status: boolean) {
  if (isConnected !== status) {
    isConnected = status;
    statusListeners.forEach((listener) => {
      try {
        listener(isConnected);
      } catch (err) {
        console.error('[inventoryLiveClient] status listener error:', err);
      }
    });
  }
}

/**
 * Handles incoming stock delta payload from the notification stream or cross-tab broadcast.
 */
export async function handleStockDelta(payload: any, isFromBroadcast = false): Promise<void> {
  if (!payload || !payload.variant_id) return;

  const isBackendSource = payload.source === 'backend';
  const record: LiveInventoryRecord = {
    tenant_code: payload.tenant_code || '',
    location_id: payload.location_id || '',
    variant_id: String(payload.variant_id),
    batch_id: payload.batch_id !== undefined ? payload.batch_id : null,
    batch_code: payload.batch_code || '',
    passed_quantity: Number(payload.passed_quantity ?? payload.available_quantity ?? 0),
    failed_quantity: Number(payload.failed_quantity ?? payload.damaged_quantity ?? 0),
    updated_at: payload.timestamp || Date.now(),
    source: isBackendSource ? 'backend' : 'sse',
  };

  // 1. Direct dump into local SQLite (skip if already bulk-persisted by inventoryStockQueue)
  if (!isBackendSource) {
    try {
      await upsertLiveStock(record);
    } catch (err) {
      console.warn('[inventoryLiveClient] Failed to dump delta into IndexedDB:', err);
    }
  }

  // 2. Notify local in-memory listeners
  stockListeners.forEach((listener) => {
    try {
      listener(record);
    } catch (err) {
      console.error('[inventoryLiveClient] stock listener error:', err);
    }
  });

  // 3. Dispatch standard window custom event
  if (typeof window !== 'undefined') {
    const customEvt = new CustomEvent(INVENTORY_STOCK_UPDATED_EVENT, { detail: record });
    (customEvt as any).__fromLiveNotification = true;
    window.dispatchEvent(customEvt);
  }

  // 4. Broadcast to other tabs/windows if not already originating from BroadcastChannel
  if (!isFromBroadcast && broadcastChannel) {
    try {
      broadcastChannel.postMessage({ type: 'STOCK_UPDATED', payload: record });
    } catch (err) {
      console.warn('[inventoryLiveClient] BroadcastChannel postMessage failed:', err);
    }
  }
}

/**
 * Event handler for centralized notification stream events.
 */
function handleNotificationReceived(notif: any): void {
  if (!notif) return;

  // Mark stream as connected whenever notifications arrive
  setConnectedStatus(true);

  let meta: any = notif.metadata;
  if (typeof meta === 'string') {
    try {
      meta = JSON.parse(meta);
    } catch { }
  }

  const isStockEvent =
    notif.type === 'stock_updated' ||
    notif.type === 'STOCK_MOVEMENT_RECORDED' ||
    meta?.type === 'stock_updated' ||
    meta?.event === 'stock_updated' ||
    (meta?.module === 'inventory' && (meta?.variant_id || meta?.sku));

  if (!isStockEvent) return;

  const payload = {
    tenant_code: meta?.tenant_code || notif.tenant_code || '',
    location_id: meta?.location_id || notif.location_id || '',
    variant_id: meta?.variant_id || notif.variant_id,
    batch_id: meta?.batch_id !== undefined ? meta.batch_id : notif.batch_id,
    batch_code: meta?.batch_code || notif.batch_code || '',
    passed_quantity: meta?.passed_quantity ?? meta?.available_quantity ?? notif.passed_quantity ?? 0,
    failed_quantity: meta?.failed_quantity ?? meta?.damaged_quantity ?? notif.failed_quantity ?? 0,
    timestamp: meta?.timestamp || notif.timestamp || Date.now(),
  };

  handleStockDelta(payload, false);
}

/**
 * Initializes the live inventory notification listeners and cross-tab BroadcastChannel.
 */
export function initInventorySSE(): void {
  if (typeof window === 'undefined') return;

  // Setup cross-tab BroadcastChannel
  if (typeof BroadcastChannel !== 'undefined' && !broadcastChannel) {
    try {
      broadcastChannel = new BroadcastChannel(INVENTORY_BROADCAST_CHANNEL);
      broadcastChannel.onmessage = (event) => {
        if (event.data?.type === 'STOCK_UPDATED' && event.data?.payload) {
          handleStockDelta(event.data.payload, true);
        } else if (event.data?.type === 'CACHE_CLEARED') {
          // Cross-tab cache invalidation
          stockListeners.forEach((listener) => {
            try {
              listener({
                variant_id: '__ALL__',
                passed_quantity: 0,
                failed_quantity: 0,
                location_id: '',
                tenant_code: '',
                updated_at: Date.now(),
                source: 'sse',
              });
            } catch (_) { }
          });
        }
      };
    } catch (err) {
      console.warn('[inventoryLiveClient] BroadcastChannel initialization failed:', err);
    }
  }

  if (!isListenerInitialized) {
    isListenerInitialized = true;
    registerNotificationConsumer('*', handleNotificationReceived);
    window.addEventListener(INVENTORY_STOCK_UPDATED_EVENT, (e: any) => {
      if (e?.detail && (e as any).__fromLiveNotification !== true) {
        const record = e.detail;
        stockListeners.forEach((listener) => {
          try {
            listener(record);
          } catch (err) {
            console.error('[inventoryLiveClient] stock listener error:', err);
          }
        });
      }
    });

    window.addEventListener('online', () => {
      if (getAuthToken()) setConnectedStatus(true);
    });
    window.addEventListener('offline', () => {
      setConnectedStatus(false);
    });
  }

  const token = getAuthToken();
  setConnectedStatus(Boolean(token));
}

/**
 * Closes local live listeners and channels.
 */
export function closeInventorySSE(): void {
  setConnectedStatus(false);
}

/**
 * Returns whether live updates are active.
 */
export function isInventorySSEConnected(): boolean {
  return isConnected;
}

/**
 * Subscribes to real-time stock delta events.
 * Returns an unsubscribe function.
 */
export function subscribeStockUpdate(listener: StockUpdateListener): () => void {
  stockListeners.add(listener);
  initInventorySSE();
  return () => {
    stockListeners.delete(listener);
  };
}

/**
 * Subscribes to connection status changes.
 * Returns an unsubscribe function.
 */
export function subscribeConnectionStatus(listener: ConnectionStatusListener): () => void {
  statusListeners.add(listener);
  initInventorySSE();
  listener(isConnected);
  return () => {
    statusListeners.delete(listener);
  };
}

/**
 * Broadcasts a cache-cleared event across tabs.
 */
export function notifyCacheCleared(): void {
  if (broadcastChannel) {
    try {
      broadcastChannel.postMessage({ type: 'CACHE_CLEARED', timestamp: Date.now() });
    } catch (_) { }
  }
}

/**
 * Broadcasts stock changed event across local window and tabs.
 */
export function notifyStockChanged(delta?: Partial<LiveInventoryRecord>): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(INVENTORY_STOCK_UPDATED_EVENT, {
        detail: {
          variant_id: delta?.variant_id || '__ALL__',
          location_id: delta?.location_id || '',
          tenant_code: delta?.tenant_code || '',
          passed_quantity: delta?.passed_quantity ?? 0,
          failed_quantity: delta?.failed_quantity ?? 0,
          updated_at: Date.now(),
          source: 'local_mutation',
          ...delta,
        },
      })
    );
  }
  notifyCacheCleared();
}
