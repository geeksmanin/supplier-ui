import { markStreamEventsRead, ReadReceiptBatcher } from '@geeksman/core-ui';
import { Notification } from './types';
import { playNotificationTone } from './notificationHelpers';
import {
  extractReadStateChangeIds,
  buildNotificationStreamUrl,
  handleSilentSyncEnvelope,
  processStandardNotificationPayload,
} from './notificationStreamHandlers';
import { computeUnreadCount } from './notificationApiSync';

export interface NotificationSSERefs {
  eventSourceRef: React.MutableRefObject<EventSource | null>;
  isConnectingRef: React.MutableRefObject<boolean>;
  reconnectTimeoutRef: React.MutableRefObject<number | null>;
  backoffRef: React.MutableRefObject<number>;
  lastEventIdRef: React.MutableRefObject<string>;
  heartbeatTimeoutRef: React.MutableRefObject<number | null>;
  lastHeartbeatTimeRef: React.MutableRefObject<number>;
  pendingNotificationsRef: React.MutableRefObject<Notification[]>;
  throttleTimeoutRef: React.MutableRefObject<number | null>;
  listenersRef: React.MutableRefObject<{ filter: (n: Notification) => boolean; callback: (n: Notification) => void }[]>;
}

export interface NotificationSSEParams {
  refs: NotificationSSERefs;
  baseUrl?: string;
  userId?: string;
  tenantCode?: string;
  token?: string;
  readBatcher: ReadReceiptBatcher;
  alertCheck: (n: Notification) => boolean;
  setSseActive: React.Dispatch<React.SetStateAction<boolean>>;
  setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
  setUnreadCount: React.Dispatch<React.SetStateAction<number>>;
  runTabChecks: () => boolean;
}

export const cleanupSSEConnection = (refs: NotificationSSERefs, setSseActive: (v: boolean) => void): void => {
  refs.isConnectingRef.current = false;
  if (refs.eventSourceRef.current) {
    refs.eventSourceRef.current.close();
    refs.eventSourceRef.current = null;
  }
  if (refs.reconnectTimeoutRef.current) {
    clearTimeout(refs.reconnectTimeoutRef.current);
    refs.reconnectTimeoutRef.current = null;
  }
  if (refs.heartbeatTimeoutRef.current) {
    clearTimeout(refs.heartbeatTimeoutRef.current);
    refs.heartbeatTimeoutRef.current = null;
  }
  setSseActive(false);
};

export const openNotificationSSE = async (params: NotificationSSEParams): Promise<void> => {
  const { refs, baseUrl, userId, tenantCode, token, readBatcher, alertCheck, setSseActive, setNotifications, setUnreadCount, runTabChecks } = params;
  if (refs.eventSourceRef.current || refs.isConnectingRef.current) return;
  refs.isConnectingRef.current = true;

  const resetHeartbeat = () => {
    refs.lastHeartbeatTimeRef.current = Date.now();
    if (refs.heartbeatTimeoutRef.current) clearTimeout(refs.heartbeatTimeoutRef.current);
    refs.heartbeatTimeoutRef.current = window.setTimeout(() => {
      cleanupSSEConnection(refs, setSseActive);
      if (runTabChecks()) void openNotificationSSE(params);
    }, 45000);
  };

  try {
    const tokenVal = token || localStorage.getItem('token') || '';
    if (!tokenVal) return;
    try {
      const payload = JSON.parse(atob(tokenVal.split('.')[1]));
      if (payload?.exp && Date.now() >= payload.exp * 1000) {
        console.warn('[NotificationSSE] JWT token expired locally, clearing token.');
        cleanupSSEConnection(refs, setSseActive);
        localStorage.removeItem('token');
        localStorage.removeItem('user_email');
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('app_logout_event'));
          if (!window.location.hash.includes('/login')) {
            window.location.hash = '#/login';
          }
        }
        return;
      }
    } catch {}

    const streamUrl = await buildNotificationStreamUrl({
      baseUrl,
      userId,
      tenantCode,
      tokenVal,
      lastEventId: refs.lastEventIdRef.current,
    });
    if (!refs.isConnectingRef.current) return;
    if (refs.eventSourceRef.current) {
      refs.eventSourceRef.current.close();
      refs.eventSourceRef.current = null;
    }

    const es = new EventSource(streamUrl);
    refs.eventSourceRef.current = es;
    setSseActive(true);
    resetHeartbeat();

    es.addEventListener('connected', () => {
      refs.backoffRef.current = 1000;
      resetHeartbeat();
    });
    es.addEventListener('keepalive', resetHeartbeat);
    es.addEventListener('notification', (e) => {
      try {
        resetHeartbeat();
        const envelope = JSON.parse(e.data);
        if (envelope.type === 'read_state_changed') {
          const ids = extractReadStateChangeIds(envelope.payload, envelope.event_id);
          if (ids.length > 0) {
            const idSet = new Set(ids);
            markStreamEventsRead(ids).catch(() => {});
            setNotifications((prev) => {
              const next = prev.map((n) => (idSet.has(n.id) ? { ...n, is_read: true } : n));
              setUnreadCount(computeUnreadCount(next, alertCheck));
              return next;
            });
          }
          return;
        }
        if (envelope.type === 'read_all_state_changed') {
          setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
          setUnreadCount(0);
          return;
        }
        if (envelope.type === 'silent_sync' || envelope.payload?.type === 'silent_sync') {
          handleSilentSyncEnvelope(envelope, tenantCode, userId);
          return;
        }

        const notif: Notification = envelope.payload;
        if (!notif) return;
        processStandardNotificationPayload({
          notif,
          envelope,
          lastEventId: (e as any).lastEventId,
          tenantCode,
          userId,
          readBatcher,
        });
        refs.listenersRef.current.forEach((listener) => {
          try {
            if (listener.filter(notif)) listener.callback(notif);
          } catch {}
        });

        refs.pendingNotificationsRef.current.push(notif);
        if (!refs.throttleTimeoutRef.current) {
          refs.throttleTimeoutRef.current = window.setTimeout(() => {
            refs.throttleTimeoutRef.current = null;
            const batch = refs.pendingNotificationsRef.current;
            refs.pendingNotificationsRef.current = [];
            setNotifications((prev) => {
              const filtered = batch.filter((item) => !prev.some((p) => p.id === item.id));
              if (filtered.length === 0) return prev;
              filtered.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
              refs.lastEventIdRef.current = filtered[filtered.length - 1].id;
              const next = [...filtered.reverse(), ...prev];
              setUnreadCount(computeUnreadCount(next, alertCheck));
              return next;
            });
            if (batch.some((item) => !item.is_read && alertCheck(item))) playNotificationTone();
          }, 100);
        }
      } catch {}
    });

    es.onerror = () => {
      cleanupSSEConnection(refs, setSseActive);
      refs.reconnectTimeoutRef.current = window.setTimeout(() => {
        refs.backoffRef.current = Math.min(refs.backoffRef.current * 2, 300000);
        if (runTabChecks()) void openNotificationSSE(params);
      }, refs.backoffRef.current);
    };
  } finally {
    refs.isConnectingRef.current = false;
  }
};
