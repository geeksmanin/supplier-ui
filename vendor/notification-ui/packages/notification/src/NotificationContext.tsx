import React, { createContext, useContext, useEffect, useState, useRef, useMemo } from 'react';
import {
  getStreamEvents,
  markStreamEventsRead,
  markAllStreamEventsRead,
  markReadStatesSynced,
  subscribeBroadcast,
  broadcastEvent,
  ReadReceiptBatcher,
  normalizeReadEntityId,
} from '@geeksman/core-ui';
import { Notification } from './types';
import {
  defaultShouldAlert,
  matchesEntityOrThread,
  runTabHeartbeatCheck,
  unregisterTabFromRegistry,
} from './notificationHelpers';
import { registerPushSubscriptionWithApi, unsubscribePushWithApi } from './notificationPush';
import {
  buildNotificationApiClient,
  computeUnreadCount,
  hydrateNotificationsSnapshot,
  executeRebuildDatabase,
  executeCatchUpSync,
} from './notificationApiSync';
import { cleanupSSEConnection, openNotificationSSE, NotificationSSERefs } from './notificationSSEManager';

export { matchesEntityOrThread };

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  sseActive: boolean;
  tabLimitExceeded: boolean;
  fetchNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  markNotificationsForEntity: (entityOrThreadId: string) => Promise<void>;
  rebuildDatabase: () => Promise<void>;
  syncCatchUp: () => Promise<void>;
  unsubscribePush: () => Promise<void>;
  reconnectSSE: () => void;
  pushPermission: 'default' | 'granted' | 'denied';
  requestPushPermission: () => Promise<void>;
  registerListener: (filter: (n: Notification) => boolean, callback: (n: Notification) => void) => () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotification must be used within a NotificationProvider');
  return context;
};

interface NotificationProviderProps {
  children: React.ReactNode;
  baseUrl?: string;
  userId?: string;
  tenantCode?: string;
  token?: string;
  shouldAlert?: (n: Notification) => boolean;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({
  children,
  baseUrl,
  userId,
  tenantCode,
  token,
  shouldAlert,
}) => {
  const alertCheck = shouldAlert || defaultShouldAlert;
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [sseActive, setSseActive] = useState(false);
  const [tabLimitExceeded, setTabLimitExceeded] = useState(false);
  const [pushPermission, setPushPermission] = useState<'default' | 'granted' | 'denied'>(
    typeof window !== 'undefined' && 'Notification' in window ? window.Notification.permission : 'default'
  );

  useEffect(() => {
    setUnreadCount(computeUnreadCount(notifications, alertCheck));
  }, [notifications]);

  const tabIdRef = useRef(Math.random().toString(36).substring(2, 11));
  const tabHeartbeatIntervalRef = useRef<number | null>(null);
  const fallbackPollingIntervalRef = useRef<number | null>(null);
  const sseRefs: NotificationSSERefs = {
    eventSourceRef: useRef<EventSource | null>(null),
    isConnectingRef: useRef(false),
    reconnectTimeoutRef: useRef<number | null>(null),
    backoffRef: useRef(1000),
    lastEventIdRef: useRef<string>(''),
    heartbeatTimeoutRef: useRef<number | null>(null),
    lastHeartbeatTimeRef: useRef<number>(Date.now()),
    pendingNotificationsRef: useRef<Notification[]>([]),
    throttleTimeoutRef: useRef<number | null>(null),
    listenersRef: useRef([]),
  };

  const api = useMemo(
    () => buildNotificationApiClient(baseUrl, tenantCode, token),
    [baseUrl, tenantCode, token]
  );

  const readBatcher = useMemo(
    () =>
      new ReadReceiptBatcher({
        apiClient: api,
        debounceMs: 400,
        entityCooldownMs: 10000,
        maxBatchSize: 100,
        getAuthToken: () =>
          token ||
          (typeof window !== 'undefined'
            ? localStorage.getItem('token') || localStorage.getItem('staff_token') || localStorage.getItem('erp_user_token')
            : null),
        onFlushed: (payload) => {
          if (payload.ids && payload.ids.length > 0) {
            markReadStatesSynced(payload.ids).catch(() => {});
          }
        },
      }),
    [api, token]
  );

  useEffect(() => {
    const cleanupLifecycle = readBatcher.attachLifecycleListeners();
    return () => {
      cleanupLifecycle();
      readBatcher.dispose();
    };
  }, [readBatcher]);

  const originalTitleRef = useRef(document.title);
  useEffect(() => {
    originalTitleRef.current = document.title.replace(/^\(\d+\)\s*/, '');
    if ('Notification' in window && window.Notification.permission === 'default') {
      window.Notification.requestPermission()
        .then((permission) => {
          if (permission === 'granted') window.dispatchEvent(new Event('notification-permission-granted'));
        })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    const baseTitle = originalTitleRef.current || document.title.replace(/^\(\d+\)\s*/, '');
    document.title = unreadCount > 0 ? `(${unreadCount}) ${baseTitle}` : baseTitle;
  }, [unreadCount]);

  const registerPushSubscription = () => registerPushSubscriptionWithApi(api, userId);
  const unsubscribePush = () => unsubscribePushWithApi(api);
  const requestPushPermission = async () => {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) return;
    try {
      const permission = await window.Notification.requestPermission();
      setPushPermission(permission);
      if (permission === 'granted') {
        window.dispatchEvent(new Event('notification-permission-granted'));
        await registerPushSubscription();
      }
    } catch {}
  };

  const fetchNotifications = async () => {
    const activeToken = token || (typeof window !== 'undefined' ? localStorage.getItem('token') : null);
    if (!activeToken || !userId) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    setLoading(true);
    try {
      await hydrateNotificationsSnapshot({
        api,
        tenantCode,
        userId,
        alertCheck,
        setNotifications,
        setUnreadCount,
        lastEventIdRef: sseRefs.lastEventIdRef,
      });
    } catch (err: any) {
      if (err?.response?.status === 401) {
        setNotifications([]);
        setUnreadCount(0);
      }
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id: string) => {
    if (!id) return;
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, is_read: true } : n));
      setUnreadCount(computeUnreadCount(next, alertCheck));
      return next;
    });
    markStreamEventsRead([id]).catch(() => {});
    broadcastEvent('READ_STATE_CHANGED', { tenant_code: tenantCode, user_id: userId, payload: { id, ids: [id] } });
    readBatcher.enqueue({ ids: [id] });
  };

  const markNotificationsForEntity = async (entityOrThreadId: string) => {
    if (!entityOrThreadId) return;
    const cleanId = normalizeReadEntityId(entityOrThreadId);
    if (!cleanId) return;
    const matchedSet = new Set<string>();
    setNotifications((prev) => {
      let changed = false;
      const next = prev.map((n) => {
        if (!n.is_read && matchesEntityOrThread(n, cleanId)) {
          matchedSet.add(n.id);
          changed = true;
          return { ...n, is_read: true };
        }
        return n;
      });
      if (changed) setUnreadCount(computeUnreadCount(next, alertCheck));
      return changed ? next : prev;
    });
    if (tenantCode && userId) {
      try {
        const cached = await getStreamEvents({ tenant_code: tenantCode, user_id: userId });
        for (const item of cached || []) {
          if (!item.is_read && matchesEntityOrThread(item as any, cleanId)) matchedSet.add(item.id);
        }
      } catch {}
    }
    const matchingIds = Array.from(matchedSet);
    if (matchingIds.length > 0) {
      markStreamEventsRead(matchingIds).catch(() => {});
      broadcastEvent('READ_STATE_CHANGED', {
        tenant_code: tenantCode,
        user_id: userId,
        payload: { id: matchingIds[0], ids: matchingIds, entity_id: cleanId },
      });
    }
    readBatcher.enqueue({ ids: matchingIds, entityIds: [cleanId] });
  };

  const markAllAsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
    markAllStreamEventsRead(tenantCode, userId).catch(() => {});
    broadcastEvent('READ_ALL_STATE_CHANGED', { tenant_code: tenantCode, user_id: userId });
    try { await api.post('/read-all'); } catch {}
  };

  const rebuildDatabase = async () => {
    setLoading(true);
    try {
      await executeRebuildDatabase({ api, tenantCode, userId, setNotifications, setUnreadCount });
    } finally { setLoading(false); }
  };

  const handleSyncCatchUp = () =>
    executeCatchUpSync({ api, tenantCode, userId, alertCheck, setNotifications, setUnreadCount });

  const registerListener = (filter: (n: Notification) => boolean, callback: (n: Notification) => void) => {
    const listener = { filter, callback };
    sseRefs.listenersRef.current.push(listener);
    return () => {
      sseRefs.listenersRef.current = sseRefs.listenersRef.current.filter((l) => l !== listener);
    };
  };

  const runTabChecks = (): boolean => {
    const allowed = runTabHeartbeatCheck(tabIdRef.current);
    setTabLimitExceeded(!allowed);
    return allowed;
  };

  const connectSSE = () =>
    openNotificationSSE({
      refs: sseRefs,
      baseUrl,
      userId,
      tenantCode,
      token,
      readBatcher,
      alertCheck,
      setSseActive,
      setNotifications,
      setUnreadCount,
      runTabChecks,
    });

  const cleanupSSE = () => cleanupSSEConnection(sseRefs, setSseActive);
  const reconnectSSE = () => {
    cleanupSSE();
    if (runTabChecks()) void connectSSE();
  };

  const startFallbackPolling = () => {
    if (!fallbackPollingIntervalRef.current) {
      fallbackPollingIntervalRef.current = window.setInterval(fetchNotifications, 60000);
    }
  };
  const stopFallbackPolling = () => {
    if (fallbackPollingIntervalRef.current) {
      clearInterval(fallbackPollingIntervalRef.current);
      fallbackPollingIntervalRef.current = null;
    }
  };

  useEffect(() => {
    const activeToken = token || (typeof window !== 'undefined' ? localStorage.getItem('token') : null);
    if (!userId || !activeToken) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    fetchNotifications();

    const unsubBroadcast = subscribeBroadcast((msg) => {
      if (msg.type === 'READ_STATE_CHANGED') {
        const rawIds: string[] = Array.isArray(msg.payload?.ids)
          ? msg.payload.ids
          : msg.payload?.id
            ? [msg.payload.id]
            : [];
        if (rawIds.length > 0) {
          const idSet = new Set(rawIds.map((id) => String(id)));
          setNotifications((prev) => {
            const next = prev.map((n) => (idSet.has(n.id) ? { ...n, is_read: true } : n));
            setUnreadCount(computeUnreadCount(next, alertCheck));
            return next;
          });
        }
      } else if (msg.type === 'READ_ALL_STATE_CHANGED') {
        setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
        setUnreadCount(0);
      } else if ((msg.type === 'BOOTSTRAP_RELOAD' || msg.type === 'EVENT_APPENDED') && tenantCode && userId) {
        getStreamEvents({ tenant_code: tenantCode, user_id: userId })
          .then((cached) => {
            if (cached && cached.length > 0) {
              setNotifications(cached as any);
              setUnreadCount(computeUnreadCount(cached as any, alertCheck));
            }
          })
          .catch(() => {});
      }
    });

    const handleChannelReadEvent = (e: any) => {
      const targetId =
        e?.detail?.cleanId || e?.detail?.channelId || e?.detail?.threadId || e?.detail?.entityId || e?.detail?.id;
      if (targetId) markNotificationsForEntity(targetId);
    };
    window.addEventListener('samwad_channel_read', handleChannelReadEvent);
    window.addEventListener('entity_notifications_read', handleChannelReadEvent);
    window.addEventListener('chat_thread_read', handleChannelReadEvent);
    window.addEventListener('chat_opened', handleChannelReadEvent);

    if (runTabChecks()) void connectSSE();
    else startFallbackPolling();

    tabHeartbeatIntervalRef.current = window.setInterval(() => {
      if (runTabChecks()) {
        stopFallbackPolling();
        if (!sseRefs.eventSourceRef.current && !sseRefs.reconnectTimeoutRef.current) void connectSSE();
      } else {
        cleanupSSE();
        startFallbackPolling();
      }
    }, 3000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        if (!sseRefs.eventSourceRef.current || Date.now() - sseRefs.lastHeartbeatTimeRef.current > 25000) reconnectSSE();
        void handleSyncCatchUp();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      unsubBroadcast();
      cleanupSSE();
      stopFallbackPolling();
      if (tabHeartbeatIntervalRef.current) clearInterval(tabHeartbeatIntervalRef.current);
      if (sseRefs.throttleTimeoutRef.current) clearTimeout(sseRefs.throttleTimeoutRef.current);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('samwad_channel_read', handleChannelReadEvent);
      window.removeEventListener('entity_notifications_read', handleChannelReadEvent);
      window.removeEventListener('chat_thread_read', handleChannelReadEvent);
      window.removeEventListener('chat_opened', handleChannelReadEvent);
      unregisterTabFromRegistry(tabIdRef.current);
    };
  }, [baseUrl, userId, tenantCode, token]);

  useEffect(() => {
    const handlePermissionGranted = () => userId && registerPushSubscription();
    const handleLogin = () =>
      userId && 'Notification' in window && window.Notification.permission === 'granted' && registerPushSubscription();
    const handleLogout = async () => {
      await unsubscribePush().catch(() => {});
      cleanupSSE();
      setNotifications([]);
      setUnreadCount(0);
    };
    window.addEventListener('notification-permission-granted', handlePermissionGranted);
    window.addEventListener('app_login_event', handleLogin);
    window.addEventListener('app_logout_event', handleLogout);
    if (userId && 'Notification' in window && window.Notification.permission === 'granted') {
      registerPushSubscription();
    }
    return () => {
      window.removeEventListener('notification-permission-granted', handlePermissionGranted);
      window.removeEventListener('app_login_event', handleLogin);
      window.removeEventListener('app_logout_event', handleLogout);
    };
  }, [userId]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        sseActive,
        tabLimitExceeded,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        markNotificationsForEntity,
        rebuildDatabase,
        syncCatchUp: handleSyncCatchUp,
        unsubscribePush,
        reconnectSSE,
        pushPermission,
        requestPushPermission,
        registerListener,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};
