import React from 'react';
import type { NotificationAdminStats } from './NotificationObservabilityPage.types';

interface NotificationObservabilityStatsProps {
  stats: NotificationAdminStats | null;
}

export const NotificationObservabilityStats: React.FC<NotificationObservabilityStatsProps> = ({ stats }) => {
  const cards = [
    {
      label: 'SSE LIVE STREAMS',
      accent: '#10b981',
      icon: '⚡',
      value: stats?.active_sse_connections ?? 0,
      sub: `Staff: ${stats?.sse_staff_connections ?? 0} • Customer: ${stats?.sse_customer_connections ?? 0}`,
    },
    {
      label: 'FIREBASE NATIVE (FCM)',
      accent: '#f59e0b',
      icon: '📱',
      value: stats?.active_fcm_devices ?? 0,
      sub: `Staff: ${stats?.fcm_staff_devices ?? 0} • Customer: ${stats?.fcm_customer_devices ?? 0}`,
    },
    {
      label: 'WEB PUSH WORKERS',
      accent: '#3b82f6',
      icon: '🌐',
      value: stats?.active_web_push ?? 0,
      sub: `Staff: ${stats?.web_push_staff ?? 0} • Customer: ${stats?.web_push_customer ?? 0}`,
    },
    {
      label: 'AUDIT NOTIFICATIONS',
      accent: '#6366f1',
      icon: '📦',
      value: stats?.total_notifications_sent ?? 0,
      sub: 'Persisted in database with zero loss',
    },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.75rem' }}>
      {cards.map((c) => (
        <div
          key={c.label}
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '1.15rem 1.25rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', backgroundColor: c.accent }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>{c.label}</span>
            <span style={{ fontSize: '1rem' }}>{c.icon}</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#0f172a', margin: '8px 0 4px 0' }}>{c.value}</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{c.sub}</div>
        </div>
      ))}
    </div>
  );
};
