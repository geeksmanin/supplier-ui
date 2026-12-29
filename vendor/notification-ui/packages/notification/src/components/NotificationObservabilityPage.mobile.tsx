import React, { useState } from 'react';
import { Button, Select, RefreshIcon, SearchIcon, FilterIcon, PlusIcon } from '@geeksman/core-ui';
import { NotificationObservabilityViewProps } from './NotificationObservabilityPage.types';
import { obsStyles } from './NotificationObservabilityPage.styles';
import { NotificationObservabilityTestTab } from './NotificationObservabilityTestTab';

export const NotificationObservabilityPageMobile: React.FC<NotificationObservabilityViewProps> = (p) => {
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
    setDevicePage,
    feed,
    feedLoading,
    refreshAll,
    selectDeviceForTest,
  } = p;

  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const tabBtn = (active: boolean): React.CSSProperties => ({
    flex: 1,
    padding: '8px 10px',
    borderRadius: '10px',
    border: 'none',
    fontSize: '0.78rem',
    fontWeight: 700,
    backgroundColor: active ? 'var(--color-primary, #2563eb)' : 'var(--color-surface, #ffffff)',
    color: active ? 'var(--color-on-primary, #ffffff)' : 'var(--color-text-secondary, #475569)',
  });

  return (
    <div style={obsStyles.mobilePage}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0, color: 'var(--color-text-primary, #0f172a)' }}>
            🔔 Live Devices Hub
          </h1>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted, #64748b)' }}>
            SSE: {stats?.active_sse_connections ?? 0} · FCM: {stats?.active_fcm_devices ?? 0} · Web: {stats?.active_web_push ?? 0}
          </span>
        </div>
        <Button variant="secondary" onClick={refreshAll} disabled={statsLoading || devicesLoading || feedLoading} style={{ padding: '6px 10px', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem' }}>
          <RefreshIcon size={13} strokeWidth={2.5} />
          Sync
        </Button>
      </div>

      <div style={{ display: 'flex', gap: '6px' }}>
        <button type="button" onClick={() => setActiveTab('devices')} style={tabBtn(activeTab === 'devices')}>
          Devices ({filteredDevices.length})
        </button>
        <button type="button" onClick={() => setActiveTab('feed')} style={tabBtn(activeTab === 'feed')}>
          Feed ({feed.length})
        </button>
        <button type="button" onClick={() => setActiveTab('test')} style={tabBtn(activeTab === 'test')}>
          Test Push
        </button>
      </div>

      {activeTab === 'devices' && (
        <>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <input
                type="text"
                placeholder="Search user, model, token..."
                value={deviceSearch}
                onChange={(e) => setDeviceSearch(e.target.value)}
                style={{ ...obsStyles.input, paddingLeft: '34px' }}
              />
              <span style={{ position: 'absolute', left: '11px', top: '11px', color: 'var(--color-text-muted, #94a3b8)' }}>
                <SearchIcon size={14} strokeWidth={2.5} />
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                border: '1px solid var(--color-border, #cbd5e1)',
                backgroundColor: userTypeFilter !== 'all' || platformFilter !== 'all' ? 'var(--color-primary-bg, #eff6ff)' : 'var(--color-surface, #ffffff)',
                color: userTypeFilter !== 'all' || platformFilter !== 'all' ? 'var(--color-primary, #2563eb)' : 'var(--color-text-muted, #64748b)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <FilterIcon size={18} strokeWidth={2.2} />
            </button>
          </div>

          {isFilterOpen && (
            <div style={obsStyles.mobileCard}>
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
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {filteredDevices.map((d) => {
              const uInfo = userDirectory[d.user_id];
              const displayName = uInfo?.name || d.user_name || d.user_id;
              return (
                <div key={d.id} style={obsStyles.mobileCard} onClick={() => selectDeviceForTest(d.user_id)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-text-primary, #0f172a)' }}>{displayName}</span>
                    <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '2px 7px', borderRadius: '6px', backgroundColor: 'var(--color-primary-bg, #eff6ff)', color: 'var(--color-primary, #2563eb)' }}>
                      {d.platform}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted, #64748b)' }}>
                    {d.has_live_sse || d.sse_connected ? '🟢 SSE Live' : '⚪ SSE Offline'} · {d.has_fcm ? '📱 FCM' : ''} {d.has_web_push ? '🔔 WebPush' : ''}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {activeTab === 'feed' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {feed.map((item) => (
            <div key={item.id} style={obsStyles.mobileCard}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--color-text-primary, #0f172a)' }}>{item.title}</span>
                <span style={{ fontSize: '0.7rem', fontWeight: 600, color: item.is_read ? 'var(--color-success, #16a34a)' : 'var(--color-warning, #ca8a04)' }}>
                  {item.is_read ? 'Read' : 'Unread'}
                </span>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary, #475569)' }}>{item.body}</div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'test' && <NotificationObservabilityTestTab {...p} />}

      <button type="button" onClick={() => setActiveTab('test')} style={obsStyles.fab} aria-label="Dispatch test notification">
        <PlusIcon size={22} strokeWidth={2.5} />
      </button>
    </div>
  );
};
