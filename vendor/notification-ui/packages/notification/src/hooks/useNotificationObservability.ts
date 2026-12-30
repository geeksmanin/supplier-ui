import { useState, useEffect, useCallback, useMemo } from 'react';
import { useToast, UIRegistry, fetchAllPaginated } from '@geeksman/core-ui';
import { notifAdminGet, notifAdminPost } from '../api/notifAdminApi';
import {
  NotificationAdminStats,
  AdminDeviceItem,
  UserDirectoryEntry,
  NotificationFeedItem,
  TestDispatchResult,
  ObservabilityTab,
  NotificationObservabilityViewProps,
} from '../components/NotificationObservabilityPage.types';

export function useNotificationObservability(): NotificationObservabilityViewProps {
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<ObservabilityTab>('devices');
  const [stats, setStats] = useState<NotificationAdminStats | null>(null);
  const [statsLoading, setStatsLoading] = useState<boolean>(false);
  const [userDirectory, setUserDirectory] = useState<Record<string, UserDirectoryEntry>>({});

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

  const fetchUserDirectory = useCallback(async () => {
    try {
      const bridge = UIRegistry.getCoreDataBridge();
      const dir: Record<string, UserDirectoryEntry> = {};

      if (bridge.fetchUsers) {
        try {
          const staffList = await bridge.fetchUsers();
          (Array.isArray(staffList) ? staffList : []).forEach((u: any) => {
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
        } catch {
          // Non-blocking directory lookup
        }
      }

      if (bridge.fetchContacts) {
        try {
          const custList = await bridge.fetchContacts();
          (Array.isArray(custList) ? custList : []).forEach((c: any) => {
            if (c.id && !dir[c.id]) {
              dir[c.id] = {
                id: c.id,
                name: c.name || `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.company_name || 'Customer',
                email: c.email,
                phone: c.phone,
                role: c.type || 'Customer',
                type: 'customer',
              };
            }
          });
        } catch {
          // Non-blocking directory lookup
        }
      }

      setUserDirectory(dir);
    } catch (err) {
      console.warn('Failed to load user directory', err);
    }
  }, []);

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

  const exportAllDevices = useCallback(async (): Promise<AdminDeviceItem[]> => {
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
    return all.filter((d: AdminDeviceItem) => {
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
    });
  }, [userTypeFilter, platformFilter, deviceSearch, userDirectory]);

  const exportAllFeed = useCallback(async (): Promise<NotificationFeedItem[]> => {
    return fetchAllPaginated(async (page, limit) => {
      const resp = await notifAdminGet('/admin/feed', { page, limit });
      const items = resp.data?.data || [];
      const pagination = resp.data?.pagination_data || resp.data?.pagination;
      const totalCount = pagination?.total_results ?? resp.data?.total ?? resp.data?.total_results;
      return { items: Array.isArray(items) ? items : [], total: totalCount };
    });
  }, []);

  useEffect(() => {
    void fetchStats();
    void fetchUserDirectory();
  }, [fetchStats, fetchUserDirectory]);

  useEffect(() => {
    if (activeTab === 'devices') {
      void fetchDevices();
    } else if (activeTab === 'feed') {
      void fetchFeed();
    }
  }, [activeTab, fetchDevices, fetchFeed]);

  const handleDispatchTest = useCallback(() => {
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

    void notifAdminPost('/admin/test-dispatch', payload)
      .then((resp) => {
        const result: TestDispatchResult = resp.data?.data || resp.data;
        setLastDispatchResult(result);
        showToast('Test notification dispatched successfully!', 'success');
        void fetchStats();
        if (activeTab === 'feed') void fetchFeed();
      })
      .catch((err: any) => {
        const msg = err?.response?.data?.message || err?.message || 'Failed to dispatch test notification';
        showToast(msg, 'error');
      })
      .finally(() => {
        setDispatching(false);
      });
  }, [targetUserId, testTitle, testBody, testType, testLink, selectedChannels, activeTab, fetchStats, fetchFeed, showToast]);

  const filteredDevices = useMemo(() => {
    if (!deviceSearch.trim()) return devices;
    const q = deviceSearch.toLowerCase();
    return devices.filter((d) => {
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
    });
  }, [devices, deviceSearch, userDirectory]);

  const refreshAll = useCallback(() => {
    void fetchStats();
    if (activeTab === 'devices') void fetchDevices();
    if (activeTab === 'feed') void fetchFeed();
  }, [activeTab, fetchStats, fetchDevices, fetchFeed]);

  const copyToken = useCallback((token: string) => {
    void navigator.clipboard?.writeText(token);
    showToast('Full FCM Device Token copied to clipboard!', 'success');
  }, [showToast]);

  const selectDeviceForTest = useCallback((userId: string) => {
    setTargetUserId(userId);
    setActiveTab('test');
  }, []);

  return {
    activeTab,
    setActiveTab,
    stats,
    statsLoading,
    userDirectory,
    devices,
    filteredDevices,
    devicesLoading,
    deviceSearch,
    setDeviceSearch,
    userTypeFilter,
    setUserTypeFilter,
    platformFilter,
    setPlatformFilter,
    devicePage,
    setDevicePage,
    deviceLimit,
    setDeviceLimit,
    deviceTotal,
    feed,
    feedLoading,
    feedPage,
    setFeedPage,
    feedLimit,
    setFeedLimit,
    feedTotal,
    targetUserId,
    setTargetUserId,
    testTitle,
    setTestTitle,
    testBody,
    setTestBody,
    testType,
    setTestType,
    testLink,
    setTestLink,
    selectedChannels,
    setSelectedChannels,
    dispatching,
    lastDispatchResult,
    refreshAll,
    fetchDevices: () => { void fetchDevices(); },
    fetchFeed: () => { void fetchFeed(); },
    exportAllDevices,
    exportAllFeed,
    handleDispatchTest,
    copyToken,
    selectDeviceForTest,
  };
}
