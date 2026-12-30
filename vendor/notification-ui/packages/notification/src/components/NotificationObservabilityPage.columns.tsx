import React from 'react';
import { Button, Column } from '@geeksman/core-ui';
import type { AdminDeviceItem, NotificationFeedItem, UserDirectoryEntry } from './NotificationObservabilityPage.types';

export const getDeviceColumns = (
  userDirectory: Record<string, UserDirectoryEntry>,
  onSendTest: (userId: string) => void,
  onCopyToken: (token: string) => void,
): Column<AdminDeviceItem>[] => [
  {
    key: 'user',
    label: 'Recipient / User',
    render: (_, row) => {
      const uInfo = userDirectory[row.user_id];
      const displayName = uInfo?.name || row.user_name || row.user_id;
      const displayEmail = uInfo?.email || row.user_email;
      const displayRole = uInfo?.role || row.user_type || 'staff';
      const isCustomer = row.user_type === 'customer' || uInfo?.type === 'customer';
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.86rem' }}>{displayName}</span>
            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: 600,
                textTransform: 'uppercase',
                padding: '1px 6px',
                borderRadius: '4px',
                backgroundColor: isCustomer ? '#fef3c7' : '#dbeafe',
                color: isCustomer ? '#92400e' : '#1e40af',
              }}
            >
              {displayRole}
            </span>
          </div>
          {displayEmail && <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{displayEmail}</span>}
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
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '3px 9px',
              borderRadius: '6px',
              fontSize: '0.75rem',
              fontWeight: 600,
              backgroundColor: isSSE ? '#ecfdf5' : '#f8fafc',
              color: isSSE ? '#047857' : '#94a3b8',
              border: isSSE ? '1px solid #a7f3d0' : '1px solid #e2e8f0',
            }}
          >
            {isSSE ? `Live SSE (${sseCount})` : 'SSE Offline'}
          </span>
          {hasFCM && (
            <span style={{ padding: '3px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }}>
              FCM Native ({row.platform})
            </span>
          )}
          {row.has_web_push && (
            <span style={{ padding: '3px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: '#faf5ff', color: '#7e22ce', border: '1px solid #e9d5ff' }}>
              Web Push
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
        <span style={{ fontSize: '0.82rem', fontWeight: 500, color: '#334155' }}>
          {row.device_model || (row.platform === 'web' ? 'Web Browser' : 'Android Device')}
        </span>
        {row.app_version && <span style={{ fontSize: '0.72rem', color: '#64748b' }}>App v{row.app_version}</span>}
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
            onCopyToken(row.device_token);
          }}
          style={{ fontSize: '0.75rem', backgroundColor: '#f1f5f9', padding: '3px 7px', borderRadius: '5px', color: '#2563eb', fontFamily: 'monospace', cursor: 'pointer', border: '1px solid #cbd5e1' }}
        >
          {masked}
        </code>
      );
    },
  },
  {
    key: 'actions',
    label: 'Actions',
    render: (_, row) => (
      <Button
        variant="secondary"
        style={{ padding: '0.3rem 0.75rem', fontSize: '0.78rem' }}
        onClick={() => onSendTest(row.user_id)}
      >
        Send Test
      </Button>
    ),
  },
];

export const getFeedColumns = (
  userDirectory: Record<string, UserDirectoryEntry>,
): Column<NotificationFeedItem>[] => [
  {
    key: 'timestamp',
    label: 'Timestamp',
    render: (_, row) => (
      <span style={{ fontSize: '0.8rem', color: '#64748b', whiteSpace: 'nowrap' }}>
        {new Date(row.created_at).toLocaleString()}
      </span>
    ),
  },
  {
    key: 'user',
    label: 'Recipient',
    render: (_, row) => {
      const name = userDirectory[row.user_id]?.name;
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span style={{ fontWeight: 600, color: row.user_id ? '#1e293b' : '#94a3b8', fontSize: '0.85rem' }}>
            {name || row.user_id || 'All Users / Broadcast'}
          </span>
          {name && row.user_id && <span style={{ fontSize: '0.72rem', color: '#94a3b8', fontFamily: 'monospace' }}>ID: {row.user_id}</span>}
        </div>
      );
    },
  },
  {
    key: 'type',
    label: 'Type',
    render: (_, row) => (
      <span style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', padding: '2px 7px', borderRadius: '5px', backgroundColor: '#f1f5f9', color: '#475569' }}>
        {row.type}
      </span>
    ),
  },
  {
    key: 'message',
    label: 'Content',
    render: (_, row) => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', maxWidth: '420px' }}>
        <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.85rem' }}>{row.title}</span>
        <span style={{ fontSize: '0.78rem', color: '#475569', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {row.body}
        </span>
      </div>
    ),
  },
  {
    key: 'status',
    label: 'Read Status',
    render: (_, row) => (
      <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: '5px', backgroundColor: row.is_read ? '#dcfce7' : '#fef9c3', color: row.is_read ? '#166534' : '#854d0e' }}>
        {row.is_read ? 'Read' : 'Unread'}
      </span>
    ),
  },
];
