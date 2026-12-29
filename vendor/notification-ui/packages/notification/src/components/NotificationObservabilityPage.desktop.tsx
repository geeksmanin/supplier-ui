import React from 'react';
import { DataTable, Button, Select } from '@geeksman/core-ui';
import type { useNotificationObservability } from '../hooks/useNotificationObservability';
export { notifAdminGet, notifAdminPost } from '../hooks/useNotificationObservability';
export type {
  NotificationAdminStats,
  AdminDeviceItem,
  NotificationFeedItem,
  TestDispatchResult,
  UserDirectoryEntry,
} from './NotificationObservabilityPage.types';
import { NotificationObservabilityStats } from './NotificationObservabilityStats';
import { NotificationObservabilityTestTab } from './NotificationObservabilityTestTab';
import { getDeviceColumns, getFeedColumns } from './NotificationObservabilityPage.columns';

export const NotificationObservabilityPageDesktop: React.FC<{ obs: ReturnType<typeof useNotificationObservability> }> = ({ obs }) => {

  const deviceColumns = getDeviceColumns(
    obs.userDirectory,
    (userId) => {
      obs.setTargetUserId(userId);
      obs.setActiveTab('test');
    },
    (token) => navigator.clipboard.writeText(token),
  );
  const feedColumns = getFeedColumns(obs.userDirectory);

  return (
    <div style={{ width: '100%', padding: '1.5rem 2rem', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
            Notification &amp; Live Devices Hub
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.85rem', margin: '4px 0 0 0' }}>
            Real-time SSE streams, FCM tokens, WebPush workers, and dispatch audit logs.
          </p>
        </div>

        <Button
          variant="secondary"
          onClick={() => {
            obs.fetchStats();
            if (obs.activeTab === 'devices') obs.fetchDevices();
            if (obs.activeTab === 'feed') obs.fetchFeed();
          }}
          disabled={obs.statsLoading || obs.devicesLoading || obs.feedLoading}
        >
          Refresh Live Data
        </Button>
      </div>

      <NotificationObservabilityStats stats={obs.stats} />

      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #e2e8f0', marginBottom: '1.25rem' }}>
        {[
          { id: 'devices' as const, label: `Live Devices (${obs.deviceTotal})` },
          { id: 'feed' as const, label: `Notification Audit Feed (${obs.feedTotal})` },
          { id: 'test' as const, label: 'Test Dispatcher' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => obs.setActiveTab(tab.id)}
            style={{
              padding: '10px 18px',
              fontSize: '0.86rem',
              fontWeight: 600,
              border: 'none',
              background: 'none',
              borderBottom: obs.activeTab === tab.id ? '3px solid #2563eb' : '3px solid transparent',
              color: obs.activeTab === tab.id ? '#2563eb' : '#64748b',
              cursor: 'pointer',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {obs.activeTab === 'devices' && (
        <div>
          <div style={{ display: 'flex', gap: '12px', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              value={obs.deviceSearch}
              onChange={(e) => obs.setDeviceSearch(e.target.value)}
              placeholder="Search user, email, device model, token..."
              style={{ flex: 1, minWidth: '240px', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
            />
            <Select
              value={obs.userTypeFilter}
              onChange={(val) => { obs.setUserTypeFilter(val); obs.setDevicePage(1); }}
              options={[
                { value: 'all', label: 'All User Types' },
                { value: 'staff', label: 'Staff' },
                { value: 'customer', label: 'Customer' },
              ]}
            />
            <Select
              value={obs.platformFilter}
              onChange={(val) => { obs.setPlatformFilter(val); obs.setDevicePage(1); }}
              options={[
                { value: 'all', label: 'All Platforms' },
                { value: 'web', label: 'Web' },
                { value: 'android', label: 'Android' },
                { value: 'ios', label: 'iOS' },
              ]}
            />
            <Button variant="primary" onClick={() => obs.setActiveTab('test')}>
              + Dispatch Test Notification
            </Button>
          </div>

          <DataTable
            data={obs.filteredDevices}
            columns={deviceColumns}
            loading={obs.devicesLoading}
            currentPage={obs.devicePage}
            setCurrentPage={(p) => obs.setDevicePage(p)}
            pageSize={obs.deviceLimit}
            setPageSize={(s) => { obs.setDeviceLimit(s); obs.setDevicePage(1); }}
            totalItems={obs.deviceTotal}
            onExportAll={obs.exportAllDevices}
            onRowClick={(row) => {
              obs.setTargetUserId(row.user_id);
              obs.setActiveTab('test');
            }}
            onRefresh={obs.fetchDevices}
            hideSearch={true}
          />
        </div>
      )}

      {obs.activeTab === 'feed' && (
        <DataTable
          data={obs.feed}
          columns={feedColumns}
          loading={obs.feedLoading}
          currentPage={obs.feedPage}
          setCurrentPage={(p) => obs.setFeedPage(p)}
          pageSize={obs.feedLimit}
          setPageSize={(s) => { obs.setFeedLimit(s); obs.setFeedPage(1); }}
          totalItems={obs.feedTotal}
          onExportAll={obs.exportAllFeed}
          onRowClick={(row) => {
            obs.setTargetUserId(row.user_id);
            obs.setActiveTab('test');
          }}
          onRefresh={obs.fetchFeed}
          hideSearch={true}
        />
      )}

      {obs.activeTab === 'test' && (
        <NotificationObservabilityTestTab
          devices={obs.devices}
          userDirectory={obs.userDirectory}
          targetUserId={obs.targetUserId}
          setTargetUserId={obs.setTargetUserId}
          testTitle={obs.testTitle}
          setTestTitle={obs.setTestTitle}
          testBody={obs.testBody}
          setTestBody={obs.setTestBody}
          testType={obs.testType}
          setTestType={obs.setTestType}
          testLink={obs.testLink}
          setTestLink={obs.setTestLink}
          selectedChannels={obs.selectedChannels}
          setSelectedChannels={obs.setSelectedChannels}
          dispatching={obs.dispatching}
          lastDispatchResult={obs.lastDispatchResult}
          onDispatch={obs.handleDispatchTest}
        />
      )}
    </div>
  );
};
