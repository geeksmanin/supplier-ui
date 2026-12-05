import axios from 'axios';
import {
  createApiClient,
  getWorkspaceFromUrl,
  getStreamEvents,
  saveStreamEvents,
  syncCatchUp,
  rebuildFromBootstrap,
} from '@geeksman/core-ui';
import { Notification } from './types';

export const buildNotificationApiClient = (baseUrl?: string, tenantCode?: string, token?: string) => {
  if (baseUrl) {
    const cleanBase = baseUrl.replace(/\/$/, '');
    const notificationBase =
      cleanBase.endsWith('/notification') || cleanBase.endsWith('/notifications')
        ? cleanBase
        : `${cleanBase}/notification`;
    const client = axios.create({ baseURL: notificationBase, headers: { 'Content-Type': 'application/json' } });
    client.interceptors.request.use((config) => {
      const t =
        token ||
        localStorage.getItem('token') ||
        localStorage.getItem('staff_token') ||
        localStorage.getItem('erp_user_token');
      if (t && config.headers) config.headers.Authorization = `Bearer ${t}`;
      if (config.headers) config.headers['X-Tenant-Code'] = tenantCode || getWorkspaceFromUrl();
      return config;
    });
    return client;
  }
  return createApiClient({ suffix: '/notification', runtimeConfigKey: 'notificationApiBaseUrl' });
};

export interface NotificationSyncDeps {
  api: any;
  tenantCode?: string;
  userId?: string;
  alertCheck: (n: Notification) => boolean;
  setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
  setUnreadCount: React.Dispatch<React.SetStateAction<number>>;
  lastEventIdRef: React.MutableRefObject<string>;
}

export const computeUnreadCount = (
  items: Notification[],
  alertCheck: (n: Notification) => boolean
): number => items.filter((n) => !n.is_read && alertCheck(n)).length;

export const hydrateNotificationsSnapshot = async (
  deps: NotificationSyncDeps
): Promise<void> => {
  const { api, tenantCode, userId, alertCheck, setNotifications, setUnreadCount, lastEventIdRef } = deps;

  if (tenantCode && userId) {
    const cached = await getStreamEvents({ tenant_code: tenantCode, user_id: userId });
    if (cached && cached.length > 0) {
      setNotifications(cached as any);
      setUnreadCount(computeUnreadCount(cached as any, alertCheck));
      lastEventIdRef.current = cached[0].id;
    }
    try {
      await syncCatchUp(api, tenantCode, userId);
      const fresh = await getStreamEvents({ tenant_code: tenantCode, user_id: userId });
      if (fresh && fresh.length > 0) {
        setNotifications(fresh as any);
        setUnreadCount(computeUnreadCount(fresh as any, alertCheck));
        lastEventIdRef.current = fresh[0].id;
        return;
      }
    } catch (streamErr: any) {
      if (streamErr?.response?.status === 401) return;
    }
  }

  const res = await api.get('');
  const items = (res.data?.data || []).map((n: Notification) => {
    if (n.metadata) {
      try {
        const meta = typeof n.metadata === 'string' ? JSON.parse(n.metadata) : n.metadata;
        if (meta.entity_name) n.entity_name = meta.entity_name;
        if (meta.entity_id) n.entity_id = meta.entity_id;
      } catch {}
    }
    return n;
  });
  setNotifications(items);
  if (items.length > 0) lastEventIdRef.current = items[0].id;
  setUnreadCount(computeUnreadCount(items, alertCheck));

  if (tenantCode && userId && items.length > 0) {
    saveStreamEvents(
      items.map((i: any, idx: number) => ({
        id: i.id,
        seq: idx + 1,
        tenant_code: tenantCode,
        user_id: userId,
        type: i.type || 'notification',
        title: i.title,
        message: i.message || i.body || '',
        link: i.link,
        metadata: i.metadata,
        is_read: Boolean(i.is_read),
        created_at: i.created_at || new Date().toISOString(),
      }))
    ).catch(() => {});
  }
};

export const executeRebuildDatabase = async (
  deps: Omit<NotificationSyncDeps, 'alertCheck' | 'lastEventIdRef'>
): Promise<void> => {
  const { api, tenantCode, userId, setNotifications, setUnreadCount } = deps;
  if (!userId || !tenantCode) return;
  const res = await rebuildFromBootstrap(api, tenantCode, userId);
  const cached = await getStreamEvents({ tenant_code: tenantCode, user_id: userId });
  setNotifications(cached as any);
  setUnreadCount(res.unreadCount);
};

export const executeCatchUpSync = async (
  deps: Omit<NotificationSyncDeps, 'lastEventIdRef'>
): Promise<void> => {
  const { api, tenantCode, userId, alertCheck, setNotifications, setUnreadCount } = deps;
  if (!userId || !tenantCode) return;
  try {
    await syncCatchUp(api, tenantCode, userId);
    const cached = await getStreamEvents({ tenant_code: tenantCode, user_id: userId });
    if (cached && cached.length > 0) {
      setNotifications(cached as any);
      setUnreadCount(computeUnreadCount(cached as any, alertCheck));
    }
  } catch {}
};
