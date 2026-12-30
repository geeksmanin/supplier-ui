import React from 'react';
import { DataTable, Column, Button, Select, PhoneIcon, RefreshIcon } from '@geeksman/core-ui';
import {
  AdminDeviceItem,
  NotificationFeedItem,
  NotificationObservabilityViewProps,
} from './NotificationObservabilityPage.types';
import { obsStyles } from './NotificationObservabilityPage.styles';
import { NotificationObservabilityTestTab } from './NotificationObservabilityTestTab';

export const NotificationObservabilityPageDesktop: React.FC<NotificationObservabilityViewProps> = (p) => {
  const {
    activeTab,
    setActiveTab,
    stats,
    statsLoading,
    userDirectory,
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
    refreshAll,
    fetchDevices,
    fetchFeed,
    exportAllDevices,
    exportAllFeed,
    copyToken,
    selectDeviceForTest,
  } = p;

  const deviceColumns: Column<AdminDeviceItem>[] = [
    {
      key: 'user',
      label: 'Recipient / User',
      render: (_, row) => {
        const uInfo = userDirectory[row.user_id];
        const displayName = uInfo?.name || row.user_name || row.user_id;
        const displayEmail = uInfo?.email || row.user_email;
        const displayRole = uInfo?.role || row.user_type || 'staff';
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontWeight: 600, color: 'var(--color-text-primary, #1e293b)', fontSize: '0.9rem' }}>
                {displayName}
              </span>
              <span style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', padding: '2px 8px', borderRadius: '6px', backgroundColor: 'var(--color-primary-bg, #e0e7ff)', color: 'var(--color-primary, #3730a3)' }}>
                {displayRole}
              </span>
            </div>
            {displayEmail && <span style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary, #475569)' }}>{displayEmail}</span>}
            <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted, #94a3b8)', fontFamily: 'monospace' }}>ID: {row.user_id}</span>
          </div>
        );
      },
    },
    {
      key: 'channels',
      label: 'Active Notification Channels',
      render: (_, row) => {
        const isSSE = Boolean(row.has_live_sse || row.sse_connected || (row.sse_connections_count && row.sse_connections_count > 0));
        const sseCount = row.sse_connections_count && row.sse_connections_count > 0 ? row.sse_connections_count : 1;
        const hasFCM = Boolean(row.has_fcm || (row.device_token && (row.platform === 'android' || row.platform === 'ios')));
        return (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
            <span style={{ padding: '3px 9px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: isSSE ? 'var(--color-success-bg, #ecfdf5)' : 'var(--color-bg-subtle, #f8fafc)', color: isSSE ? 'var(--color-success, #047857)' : 'var(--color-text-muted, #94a3b8)' }}>
              {isSSE ? `Live SSE (${sseCount})` : 'SSE Offline'}
            </span>
            {hasFCM && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '3px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: 'var(--color-primary-bg, #eff6ff)', color: 'var(--color-primary, #1d4ed8)' }}>
                <PhoneIcon size={12} strokeWidth={2.5} />
                FCM ({row.platform})
              </span>
            )}
            {row.has_web_push && (
              <span style={{ padding: '3px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: 'var(--color-bg-subtle, #faf5ff)', color: 'var(--color-accent, #7e22ce)' }}>
                🔔 Web Push
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'hardware',
      label: 'Device & Client App',
      render: (_, row) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--color-text-secondary, #334155)' }}>
            {row.device_model || (row.platform === 'web' ? 'Web Browser' : 'Android Device')}
          </span>
          {row.app_version && <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted, #64748b)' }}>App v{row.app_version}</span>}
        </div>
      ),
    },
    {
      key: 'token',
      label: 'Push Token Fingerprint',
      render: (_, row) => {
        if (!row.device_token) return <span>—</span>;
        const masked = row.device_token.length > 20 ? `${row.device_token.slice(0, 10)}...${row.device_token.slice(-8)}` : row.device_token;
        return (
          <code
            title="Click to copy full token"
            onClick={(e) => {
              e.stopPropagation();
              copyToken(row.device_token);
            }}
            style={{ fontSize: '0.75rem', backgroundColor: 'var(--color-bg-subtle, #f1f5f9)', padding: '3px 7px', borderRadius: '5px', color: 'var(--color-primary, #2563eb)', fontFamily: 'monospace', cursor: 'pointer', border: '1px solid var(--color-border, #cbd5e1)' }}
          >
            {masked} 📋
          </code>
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <Button variant="secondary" style={{ padding: '0.3rem 0.75rem', fontSize: '0.78rem' }} onClick={() => selectDeviceForTest(row.user_id)}>
          Send Test
        </Button>
      ),
    },
  ];

  const feedColumns: Column<NotificationFeedItem>[] = [
    {
      key: 'timestamp',
      label: 'Timestamp',
      render: (_, row) => <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted, #64748b)', whiteSpace: 'nowrap' }}>{new Date(row.created_at).toLocaleString()}</span>,
    },
    {
      key: 'user',
      label: 'Recipient',
      render: (_, row) => {
        const name = userDirectory[row.user_id]?.name;
        return <span style={{ fontWeight: 600, color: 'var(--color-text-primary, #1e293b)', fontSize: '0.85rem' }}>{name || row.user_id || 'Broadcast'}</span>;
      },
    },
    {
      key: 'type',
      label: 'Type',
      render: (_, row) => (
        <span style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', padding: '2px 7px', borderRadius: '5px', backgroundColor: 'var(--color-bg-subtle, #f1f5f9)', color: 'var(--color-text-secondary, #475569)' }}>
          {row.type}
        </span>
      ),
    },
    {
      key: 'message',
      label: 'Content',
      render: (_, row) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', maxWidth: '420px' }}>
          <span style={{ fontWeight: 600, color: 'var(--color-text-primary, #0f172a)', fontSize: '0.85rem' }}>{row.title}</span>
          <span style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary, #475569)' }}>{row.body}</span>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Read Status',
      render: (_, row) => (
        <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: '5px', backgroundColor: row.is_read ? 'var(--color-success-bg, #dcfce7)' : 'var(--color-warning-bg, #fef9c3)', color: row.is_read ? 'var(--color-success, #166534)' : 'var(--color-warning, #854d0e)' }}>
          {row.is_read ? 'Read' : 'Unread'}
        </span>
      ),
    },
  ];

  const tabStyle = (active: boolean): React.CSSProperties => ({
    padding: '0.6rem 1.1rem',
    border: 'none',
    background: 'none',
    borderBottom: active ? '2px solid var(--color-primary, #2563eb)' : '2px solid transparent',
    color: active ? 'var(--color-primary, #2563eb)' : 'var(--color-text-muted, #64748b)',
    fontWeight: active ? 700 : 500,
    fontSize: '0.88rem',
    cursor: 'pointer',
  });

  return (
    <div style={obsStyles.page}>
      <div style={obsStyles.headerRow}>
        <div>
          <h1 style={obsStyles.title}>🔔 Notification &amp; Live Devices Hub</h1>
          <p style={obsStyles.subtitle}>Real-time observability across SSE streams, FCM devices, and Web Push workers.</p>
        </div>
        <Button
          variant="secondary"
          onClick={refreshAll}
          disabled={statsLoading || devicesLoading || feedLoading}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem' }}
        >
          <RefreshIcon size={14} strokeWidth={2.2} />
          Refresh Live Data
        </Button>
      </div>

      <div style={obsStyles.kpiGrid}>
        <div style={obsStyles.kpiCard}>
          <span style={obsStyles.kpiLabel}>SSE LIVE STREAMS</span>
          <div style={obsStyles.kpiValue}>{stats?.active_sse_connections ?? 0}</div>
          <div style={obsStyles.kpiSub}>
            <span>Staff: <strong>{stats?.sse_staff_connections ?? 0}</strong></span>
            <span>•</span>
            <span>Customer: <strong>{stats?.sse_customer_connections ?? 0}</strong></span>
          </div>
        </div>
        <div style={obsStyles.kpiCard}>
          <span style={obsStyles.kpiLabel}>NATIVE DEVICES (FCM)</span>
          <div style={obsStyles.kpiValue}>{stats?.active_fcm_devices ?? 0}</div>
          <div style={obsStyles.kpiSub}>
            <span>Staff: <strong>{stats?.fcm_staff_devices ?? 0}</strong></span>
            <span>•</span>
            <span>Customer: <strong>{stats?.fcm_customer_devices ?? 0}</strong></span>
          </div>
        </div>
        <div style={obsStyles.kpiCard}>
          <span style={obsStyles.kpiLabel}>WEB PUSH BROWSERS</span>
          <div style={obsStyles.kpiValue}>{stats?.active_web_push ?? 0}</div>
          <div style={obsStyles.kpiSub}>
            <span>Staff: <strong>{stats?.web_push_staff ?? 0}</strong></span>
            <span>•</span>
            <span>Customer: <strong>{stats?.web_push_customer ?? 0}</strong></span>
          </div>
        </div>
        <div style={obsStyles.kpiCard}>
          <span style={obsStyles.kpiLabel}>AUDIT NOTIFICATIONS</span>
          <div style={obsStyles.kpiValue}>{stats?.total_notifications_sent ?? 0}</div>
          <div style={obsStyles.kpiSub}>Persisted with zero loss</div>
        </div>
      </div>

      <div style={obsStyles.tabsBar}>
        <button type="button" onClick={() => setActiveTab('devices')} style={tabStyle(activeTab === 'devices')}>
          Active Devices ({deviceTotal})
        </button>
        <button type="button" onClick={() => setActiveTab('feed')} style={tabStyle(activeTab === 'feed')}>
          Notification Audit Feed ({feedTotal})
        </button>
        <button type="button" onClick={() => setActiveTab('test')} style={tabStyle(activeTab === 'test')}>
          Test Dispatcher
        </button>
      </div>

      {activeTab === 'devices' && (
        <div>
          <div style={obsStyles.filterBar}>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', flex: 1 }}>
              <input
                type="text"
                placeholder="Search user, email, device model, token..."
                value={deviceSearch}
                onChange={(e) => setDeviceSearch(e.target.value)}
                style={{ ...obsStyles.input, maxWidth: '300px' }}
              />
              <div style={{ width: '160px' }}>
                <Select
                  value={userTypeFilter}
                  onChange={(val) => {
                    setUserTypeFilter(String(val));
                    setDevicePage(1);
                  }}
                  options={[
                    { value: 'all', label: 'All Roles' },
                    { value: 'staff', label: 'Staff' },
                    { value: 'customer', label: 'Customer' },
                  ]}
                />
              </div>
              <div style={{ width: '160px' }}>
                <Select
                  value={platformFilter}
                  onChange={(val) => {
                    setPlatformFilter(String(val));
                    setDevicePage(1);
                  }}
                  options={[
                    { value: 'all', label: 'All Platforms' },
                    { value: 'web', label: 'Web' },
                    { value: 'android', label: 'Android' },
                    { value: 'ios', label: 'iOS' },
                  ]}
                />
              </div>
            </div>
            <Button variant="primary" onClick={() => setActiveTab('test')} style={{ fontSize: '0.82rem' }}>
              + Dispatch Test Notification
            </Button>
          </div>

          <DataTable
            data={filteredDevices}
            columns={deviceColumns}
            loading={devicesLoading}
            currentPage={devicePage}
            setCurrentPage={setDevicePage}
            pageSize={deviceLimit}
            setPageSize={(s) => {
              setDeviceLimit(s);
              setDevicePage(1);
            }}
            totalItems={deviceTotal}
            onExportAll={exportAllDevices}
            onRefresh={fetchDevices}
            onRowClick={(row) => selectDeviceForTest(row.user_id)}
            hideSearch={true}
          />
        </div>
      )}

      {activeTab === 'feed' && (
        <DataTable
          data={feed}
          columns={feedColumns}
          loading={feedLoading}
          currentPage={feedPage}
          setCurrentPage={setFeedPage}
          pageSize={feedLimit}
          setPageSize={(s) => {
            setFeedLimit(s);
            setFeedPage(1);
          }}
          totalItems={feedTotal}
          onExportAll={exportAllFeed}
          onRefresh={fetchFeed}
          onRowClick={(row) => {
            if (row.user_id) selectDeviceForTest(row.user_id);
          }}
          hideSearch={true}
        />
      )}

      {activeTab === 'test' && <NotificationObservabilityTestTab {...p} />}
    </div>
  );
};
