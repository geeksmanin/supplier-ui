import { useState, useEffect, useCallback, useMemo } from 'react';
import { apiClient, fetchAllPaginated, useTenantUsers, useToast } from '@geeksman/core-ui';
import type {
  NotificationAdminStats,
  AdminDeviceItem,
  UserDirectoryEntry,
  NotificationFeedItem,
  TestDispatchResult,
} from '../components/NotificationObservabilityPage.types';

export async function notifAdminGet(endpoint: string, params?: Record<string, any>) {
  let clean = endpoint.replace(/^\/api\/v1/, '');
  if (!clean.startsWith('/')) clean = '/' + clean;
  if (!clean.startsWith('/notification')) {
    clean = `/notification${clean}`;
  }
  try {
    return await apiClient.get(clean, { params });
  } catch (err: any) {
    if (err.response?.status === 404) {
      const direct = clean.replace('/notification', '');
      try {
        return await apiClient.get(direct, { params });
      } catch (err2: any) {
        if (err2.response?.status !== 404) throw err2;
      }
    }
    throw err;
  }
}

export async function notifAdminPost(endpoint: string, data?: any) {
  let clean = endpoint.replace(/^\/api\/v1/, '');
  if (!clean.startsWith('/')) clean = '/' + clean;
  if (!clean.startsWith('/notification')) {
    clean = `/notification${clean}`;
  }
  try {
    return await apiClient.post(clean, data);
  } catch (err: any) {
    if (err.response?.status === 404) {
      const direct = clean.replace('/notification', '');
      try {
        return await apiClient.post(direct, data);
      } catch (err2: any) {
        if (err2.response?.status !== 404) throw err2;
      }
    }
    throw err;
  }
}

export const useNotificationObservability = () => {
  const { showToast } = useToast();
  const { users: tenantUsers } = useTenantUsers();

  const [activeTab, setActiveTab] = useState<'devices' | 'feed' | 'test'>('devices');
  const [stats, setStats] = useState<NotificationAdminStats | null>(null);
  const [statsLoading, setStatsLoading] = useState<boolean>(false);

  const [devices, setDevices] = useState<AdminDeviceItem[]>([]);
  const [devicesLoading, setDevicesLoading] = useState<boolean>(false);
  const [deviceSearch, setDeviceSearch] = useState<string>('');
  const [userTypeFilter, setUserTypeFilter] = useState<string>('all');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [devicePage, setDevicePage] = useState<number>(1);
  const [deviceLimit, setDeviceLimit] = useState<number>(20);
  const [deviceTotal, setDeviceTotal] = useState<number>(0);

  const [feed, setFeed] = useState<NotificationFeedItem[]>([]);
  const [feedLoading, setFeedLoading] = useState<boolean>(false);
  const [feedPage, setFeedPage] = useState<number>(1);
  const [feedLimit, setFeedLimit] = useState<number>(10);
  const [feedTotal, setFeedTotal] = useState<number>(0);

  const [targetUserId, setTargetUserId] = useState<string>('');
  const [testTitle, setTestTitle] = useState<string>('System Broadcast Alert');
  const [testBody, setTestBody] = useState<string>('This is a real-time multi-channel notification verification test.');
  const [testType, setTestType] = useState<string>('mention');
  const [testLink, setTestLink] = useState<string>('/dashboard');
  const [selectedChannels, setSelectedChannels] = useState<string[]>(['sse', 'webpush', 'fcm']);
  const [dispatching, setDispatching] = useState<boolean>(false);
  const [lastDispatchResult, setLastDispatchResult] = useState<TestDispatchResult | null>(null);

  const userDirectory = useMemo(() => {
    const dir: Record<string, UserDirectoryEntry> = {};
    (tenantUsers || []).forEach((u: any) => {
      if (u.id) {
        dir[u.id] = {
          id: u.id,
          name: u.name || `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email || 'Staff User',
          email: u.email,
          phone: u.phone,
          role: u.role || (u.roles && u.roles[0]?.name) || 'Staff',
          type: 'staff',
        };
      }
    });
    return dir;
  }, [tenantUsers]);

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const resp = await notifAdminGet('/admin/stats');
      const data = resp.data?.data || resp.data;
      if (data) {
        setStats({
          active_sse_connections: data.active_sse_connections ?? data.live_sse_connections ?? 0,
          sse_staff_connections: data.sse_staff_connections ?? data.live_sse_staff_count ?? 0,
          sse_customer_connections: data.sse_customer_connections ?? data.live_sse_customer_count ?? 0,
          active_fcm_devices: data.active_fcm_devices ?? data.fcm_devices_count ?? 0,
          fcm_staff_devices: data.fcm_staff_devices ?? data.staff_devices_count ?? 0,
          fcm_customer_devices: data.fcm_customer_devices ?? data.customer_devices_count ?? 0,
          active_web_push: data.active_web_push ?? data.web_push_count ?? 0,
          web_push_staff: data.web_push_staff ?? 0,
          web_push_customer: data.web_push_customer ?? 0,
          total_notifications_sent: data.total_notifications_sent ?? data.total_notifications_count ?? 0,
          total_active_devices: data.total_active_devices ?? 0,
        });
      }
    } catch (err) {
      console.warn('Failed to load notification stats:', err);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const fetchDevices = useCallback(async () => {
    setDevicesLoading(true);
    try {
      const params: Record<string, any> = { page: devicePage, limit: deviceLimit };
      if (userTypeFilter !== 'all') params.user_type = userTypeFilter;
      if (platformFilter !== 'all') params.platform = platformFilter;
      const resp = await notifAdminGet('/admin/devices', params);
      const items = resp.data?.data || [];
      setDevices(Array.isArray(items) ? items : []);
      const pagination = resp.data?.pagination_data || resp.data?.pagination;
      const headerTotal = resp.headers?.['x-total-count'] ? parseInt(resp.headers['x-total-count'], 10) : undefined;
      setDeviceTotal(pagination?.total_results ?? headerTotal ?? resp.data?.total ?? resp.data?.total_results ?? items.length);
    } catch (err) {
      console.warn('Failed to load devices:', err);
      setDevices([]);
    } finally {
      setDevicesLoading(false);
    }
  }, [devicePage, deviceLimit, userTypeFilter, platformFilter]);

  const fetchFeed = useCallback(async () => {
    setFeedLoading(true);
    try {
      const resp = await notifAdminGet('/admin/feed', { page: feedPage, limit: feedLimit });
      const items = resp.data?.data || [];
      setFeed(Array.isArray(items) ? items : []);
      const pagination = resp.data?.pagination_data || resp.data?.pagination;
      const headerTotal = resp.headers?.['x-total-count'] ? parseInt(resp.headers['x-total-count'], 10) : undefined;
      setFeedTotal(pagination?.total_results ?? headerTotal ?? resp.data?.total ?? resp.data?.total_results ?? items.length);
    } catch (err) {
      console.warn('Failed to load feed:', err);
      setFeed([]);
    } finally {
      setFeedLoading(false);
    }
  }, [feedPage, feedLimit]);

  const exportAllDevices = useCallback(async () => {
    const all = await fetchAllPaginated(async (page, limit) => {
      const params: Record<string, any> = { page, limit };
      if (userTypeFilter !== 'all') params.user_type = userTypeFilter;
      if (platformFilter !== 'all') params.platform = platformFilter;
      const resp = await notifAdminGet('/admin/devices', params);
      const items = resp.data?.data || [];
      const pagination = resp.data?.pagination_data || resp.data?.pagination;
      const totalCount = pagination?.total_results ?? resp.data?.total ?? resp.data?.total_results;
      return { items: Array.isArray(items) ? items : [], total: totalCount };
    });
    if (!deviceSearch.trim()) return all;
    const q = deviceSearch.toLowerCase();
    return all.filter(
      (d: any) =>
        (d.user_id || '').toLowerCase().includes(q) ||
        (d.device_id || '').toLowerCase().includes(q) ||
        (d.device_model || '').toLowerCase().includes(q) ||
        (d.platform || '').toLowerCase().includes(q),
    );
  }, [userTypeFilter, platformFilter, deviceSearch]);

  const exportAllFeed = useCallback(async () => {
    return fetchAllPaginated(async (page, limit) => {
      const resp = await notifAdminGet('/admin/feed', { page, limit });
      const items = resp.data?.data || [];
      const pagination = resp.data?.pagination_data || resp.data?.pagination;
      const totalCount = pagination?.total_results ?? resp.data?.total ?? resp.data?.total_results;
      return { items: Array.isArray(items) ? items : [], total: totalCount };
    });
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    if (activeTab === 'devices') fetchDevices();
    else if (activeTab === 'feed') fetchFeed();
  }, [activeTab, fetchDevices, fetchFeed]);

  const handleDispatchTest = async () => {
    if (!targetUserId.trim()) {
      showToast('Please specify a target User ID', 'warning');
      return;
    }
    if (!testTitle.trim() || !testBody.trim()) {
      showToast('Title and body are required', 'warning');
      return;
    }
    setDispatching(true);
    setLastDispatchResult(null);
    try {
      const payload = {
        user_id: targetUserId.trim(),
        recipient_id: targetUserId.trim(),
        title: testTitle.trim(),
        body: testBody.trim(),
        type: testType,
        link: testLink.trim() || undefined,
        route: testLink.trim() || undefined,
        channels: selectedChannels.length > 0 ? selectedChannels : undefined,
      };
      const resp = await notifAdminPost('/admin/test-dispatch', payload);
      setLastDispatchResult(resp.data?.data || resp.data);
      showToast('Test notification dispatched successfully!', 'success');
      fetchStats();
      if (activeTab === 'feed') fetchFeed();
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || 'Failed to dispatch test notification', 'error');
    } finally {
      setDispatching(false);
    }
  };

  const filteredDevices = useMemo(
    () =>
      devices.filter((d) => {
        if (!deviceSearch.trim()) return true;
        const q = deviceSearch.toLowerCase();
        const u = userDirectory[d.user_id];
        return (
          d.user_id.toLowerCase().includes(q) ||
          (d.user_name && d.user_name.toLowerCase().includes(q)) ||
          (d.user_email && d.user_email.toLowerCase().includes(q)) ||
          (u?.name && u.name.toLowerCase().includes(q)) ||
          (u?.email && u.email.toLowerCase().includes(q)) ||
          (d.device_model && d.device_model.toLowerCase().includes(q)) ||
          (d.app_version && d.app_version.toLowerCase().includes(q)) ||
          (d.device_token && d.device_token.toLowerCase().includes(q))
        );
      }),
    [devices, deviceSearch, userDirectory],
  );

  return {
    activeTab, setActiveTab,
    stats, statsLoading, fetchStats,
    userDirectory,
    devices, filteredDevices, devicesLoading, fetchDevices, exportAllDevices,
    deviceSearch, setDeviceSearch,
    userTypeFilter, setUserTypeFilter,
    platformFilter, setPlatformFilter,
    devicePage, setDevicePage,
    deviceLimit, setDeviceLimit,
    deviceTotal,
    feed, feedLoading, fetchFeed, exportAllFeed,
    feedPage, setFeedPage,
    feedLimit, setFeedLimit,
    feedTotal,
    targetUserId, setTargetUserId,
    testTitle, setTestTitle,
    testBody, setTestBody,
    testType, setTestType,
    testLink, setTestLink,
    selectedChannels, setSelectedChannels,
    dispatching, lastDispatchResult,
    handleDispatchTest,
  };
};
