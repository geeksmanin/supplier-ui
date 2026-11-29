import { EventBusMessage, EventBusActionType, StreamEventRecord } from './types';

const CHANNEL_NAME = 'geeksman_event_bus';
const FALLBACK_STORAGE_KEY = 'geeksman_event_bus_msg';

let channel: BroadcastChannel | null = null;
const subscribers = new Set<(msg: EventBusMessage) => void>();

if (typeof window !== 'undefined') {
  if ('BroadcastChannel' in window) {
    try {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = (event: MessageEvent) => {
        if (event.data && typeof event.data === 'object' && event.data.type) {
          notifySubscribers(event.data as EventBusMessage);
        }
      };
    } catch (e) {
      console.warn('BroadcastChannel failed to initialize, using fallback:', e);
      channel = null;
    }
  }

  // Fallback for older environments or cross-origin iframes
  window.addEventListener('storage', (event) => {
    if (event.key === FALLBACK_STORAGE_KEY && event.newValue) {
      try {
        const msg = JSON.parse(event.newValue) as EventBusMessage;
        notifySubscribers(msg);
      } catch (e) {
        // ignore parse error
      }
    }
  });
}

function notifySubscribers(msg: EventBusMessage) {
  subscribers.forEach((cb) => {
    try {
      cb(msg);
    } catch (err) {
      console.error('Error in event bus subscriber callback:', err);
    }
  });
}

/**
 * Broadcast an event to all open browser tabs
 */
export function broadcastEvent(
  type: EventBusActionType,
  options?: { tenant_code?: string; user_id?: string; payload?: any }
): void {
  const msg: EventBusMessage = {
    type,
    tenant_code: options?.tenant_code,
    user_id: options?.user_id,
    payload: options?.payload,
    timestamp: Date.now(),
  };

  // 1. Notify local subscribers in the current tab
  notifySubscribers(msg);

  // 2. Broadcast to other tabs
  if (channel) {
    try {
      channel.postMessage(msg);
    } catch (err) {
      console.warn('Failed to post message to BroadcastChannel:', err);
    }
  } else if (typeof window !== 'undefined' && window.localStorage) {
    try {
      localStorage.setItem(FALLBACK_STORAGE_KEY, JSON.stringify(msg));
    } catch (err) {
      // storage quota or private mode
    }
  }
}

/**
 * Subscribe to cross-tab event bus notifications
 */
export function subscribeBroadcast(handler: (msg: EventBusMessage) => void): () => void {
  subscribers.add(handler);
  return () => {
    subscribers.delete(handler);
  };
}

export type NotificationConsumerHandler = (event: StreamEventRecord) => void;
export type NotificationConsumerFilter = string | ((event: StreamEventRecord) => boolean);

interface RegisteredConsumer {
  module?: string;
  filter?: (event: StreamEventRecord) => boolean;
  handler: NotificationConsumerHandler;
}

const registeredConsumers = new Set<RegisteredConsumer>();
const recentDispatchedIds = new Map<string, number>();
let isDispatcherRegistered = false;

function shouldDedupeEvent(event: StreamEventRecord): boolean {
  const id = event?.id ? String(event.id) : '';
  if (!id || id.startsWith('sync-') || id.startsWith('temp-')) return false;
  const now = Date.now();
  const prev = recentDispatchedIds.get(id);
  if (prev && now - prev < 3000) {
    return true;
  }
  recentDispatchedIds.set(id, now);
  if (recentDispatchedIds.size > 200) {
    const oldestKey = recentDispatchedIds.keys().next().value;
    if (oldestKey) recentDispatchedIds.delete(oldestKey);
  }
  return false;
}

/**
 * Directly dispatch an event to all registered notification consumers.
 * Used by syncEngine during offline catch-up so module consumers receive caught-up stream events.
 */
export function dispatchToNotificationConsumers(event: StreamEventRecord): void {
  if (!event || (event as any).count !== undefined) return;
  if (shouldDedupeEvent(event)) return;
  registeredConsumers.forEach((consumer) => {
    try {
      let matches = true;

      if (consumer.module && consumer.module !== '*') {
        const evMod = (event.module || '').toLowerCase();
        if (evMod !== consumer.module.toLowerCase()) {
          matches = false;
        }
      }

      if (matches && consumer.filter) {
        matches = consumer.filter(event);
      }

      if (matches) {
        consumer.handler(event);
      }
    } catch (err) {
      console.error('Error in registered notification consumer:', err);
    }
  });
}

function ensureConsumerDispatcher() {
  if (isDispatcherRegistered) return;
  isDispatcherRegistered = true;

  subscribeBroadcast((busMsg) => {
    if (busMsg.type !== 'EVENT_APPENDED' || !busMsg.payload) return;
    const event = busMsg.payload as StreamEventRecord;
    dispatchToNotificationConsumers(event);
  });

  if (typeof window !== 'undefined') {
    window.addEventListener('notification_received', (e: Event) => {
      const notif = (e as CustomEvent)?.detail;
      if (!notif || typeof notif !== 'object') return;
      let meta = notif.metadata;
      if (typeof meta === 'string') {
        try { meta = JSON.parse(meta); } catch (_) {}
      }
      dispatchToNotificationConsumers({
        ...notif,
        id: String(notif.id || `sync-${Date.now()}`),
        seq: Number(notif.seq || 0),
        tenant_code: notif.tenant_code || '',
        user_id: notif.user_id || '',
        module: String(notif.module || meta?.module || ''),
        type: String(notif.type || 'notification'),
        title: String(notif.title || ''),
        message: String(notif.message || notif.body || ''),
        link: notif.link,
        metadata: notif.metadata,
        is_read: Boolean(notif.is_read),
        created_at: notif.created_at || new Date().toISOString(),
        ...(notif.entity_name ? { entity_name: notif.entity_name } : {}),
        ...(notif.entity_id ? { entity_id: notif.entity_id } : {}),
      } as StreamEventRecord);
    });
  }
}

/**
 * Register a module consumer on the central notification broadcast stream.
 * Receives complete notification payloads and allows each module to decide whether to process or discard.
 *
 * @param moduleOrFilter The target module name (e.g. 'samwad', 'ticketing') or custom filter function. Pass '*' to receive all.
 * @param handler Callback receiving the complete notification payload.
 * @returns Unsubscribe function to unregister the consumer.
 */
export function registerNotificationConsumer(
  moduleOrFilter: NotificationConsumerFilter,
  handler: NotificationConsumerHandler
): () => void {
  ensureConsumerDispatcher();
  const consumer: RegisteredConsumer = {
    module: typeof moduleOrFilter === 'string' ? moduleOrFilter : undefined,
    filter: typeof moduleOrFilter === 'function' ? moduleOrFilter : undefined,
    handler,
  };
  registeredConsumers.add(consumer);
  return () => {
    registeredConsumers.delete(consumer);
  };
}
