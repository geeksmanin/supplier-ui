import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import { NotificationObservabilityViewProps } from './NotificationObservabilityPage.types';
import { obsStyles } from './NotificationObservabilityPage.styles';

const CHANNEL_OPTIONS = [
  { key: 'sse', label: '⚡ In-App (SSE)', color: 'var(--color-success, #10b981)', bg: 'var(--color-success-bg, #ecfdf5)', border: 'var(--color-success-border, #a7f3d0)' },
  { key: 'webpush', label: '🔔 Web Push (PWA)', color: 'var(--color-accent, #7e22ce)', bg: 'var(--color-bg-subtle, #faf5ff)', border: 'var(--color-border, #e9d5ff)' },
  { key: 'fcm', label: '📱 Native FCM', color: 'var(--color-primary, #1d4ed8)', bg: 'var(--color-primary-bg, #eff6ff)', border: 'var(--color-primary-border, #bfdbfe)' },
] as const;

export const NotificationObservabilityTestTab: React.FC<
  Pick<
    NotificationObservabilityViewProps,
    | 'devices'
    | 'userDirectory'
    | 'targetUserId'
    | 'setTargetUserId'
    | 'testTitle'
    | 'setTestTitle'
    | 'testBody'
    | 'setTestBody'
    | 'testType'
    | 'setTestType'
    | 'testLink'
    | 'setTestLink'
    | 'selectedChannels'
    | 'setSelectedChannels'
    | 'dispatching'
    | 'lastDispatchResult'
    | 'handleDispatchTest'
  >
> = ({
  devices,
  userDirectory,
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
  handleDispatchTest,
}) => (
  <div style={{ maxWidth: '720px', ...obsStyles.kpiCard, padding: '1.5rem 1.75rem' }}>
    <div style={{ marginBottom: '1.25rem' }}>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--color-text-primary, #0f172a)', margin: '0 0 4px 0' }}>
        Multi-Channel Live Notification Dispatcher
      </h3>
      <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted, #64748b)', margin: 0 }}>
        Broadcasts simultaneously to live SSE web stream, Firebase Native Push (FCM), and WebPush service workers.
      </p>
    </div>

    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div>
        <label style={obsStyles.label}>Recipient User ID *</label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Select
            value={targetUserId}
            onChange={(val) => setTargetUserId(String(val))}
            options={[
              { value: '', label: '— Select a Recipient —' },
              ...devices.map((d) => {
                const u = userDirectory[d.user_id];
                const name = u?.name || d.user_name || d.user_id;
                const email = u?.email || d.user_email || '';
                const sseLive = d.has_live_sse || d.sse_connected;
                const badges: string[] = [];
                if (sseLive) badges.push(`🟢 SSE×${d.sse_connections_count || 1}`);
                if (d.has_web_push) badges.push('🔔 WebPush');
                if (d.has_fcm) badges.push('📱 FCM');
                const roleTag = d.user_type === 'customer' ? 'Customer' : 'Staff';
                return {
                  value: d.user_id,
                  label: `${name}${email ? ` · ${email}` : ''} [${roleTag}]${badges.length ? '  ' + badges.join(' ') : ''}`,
                };
              }),
              ...Object.values(userDirectory)
                .filter((u) => !devices.some((d) => d.user_id === u.id))
                .map((u) => ({
                  value: u.id,
                  label: `${u.name}${u.email ? ` · ${u.email}` : ''} [${u.type === 'customer' ? 'Customer' : 'Staff'}]`,
                })),
            ]}
          />
          <input
            type="text"
            value={targetUserId}
            onChange={(e) => setTargetUserId(e.target.value)}
            placeholder="Or enter user UUID directly (e.g. 6a2c-4b12...)"
            style={obsStyles.input}
          />
          {targetUserId && userDirectory[targetUserId] && (
            <div style={{ padding: '6px 12px', backgroundColor: 'var(--color-success-bg, #f0fdf4)', border: '1px solid var(--color-success-border, #bbf7d0)', borderRadius: '6px', fontSize: '0.78rem', color: 'var(--color-success, #166534)' }}>
              Selected: <strong>{userDirectory[targetUserId].name}</strong>
              {userDirectory[targetUserId].email ? ` (${userDirectory[targetUserId].email})` : ''}
              {' • '}
              <span style={{ textTransform: 'uppercase', fontWeight: 600 }}>{userDirectory[targetUserId].role}</span>
            </div>
          )}
        </div>
      </div>

      <div>
        <label style={obsStyles.label}>Notification Title *</label>
        <input
          type="text"
          value={testTitle}
          onChange={(e) => setTestTitle(e.target.value)}
          placeholder="e.g. New Sales Order Created"
          style={obsStyles.input}
        />
      </div>

      <div>
        <label style={obsStyles.label}>Notification Body *</label>
        <textarea
          value={testBody}
          onChange={(e) => setTestBody(e.target.value)}
          rows={3}
          placeholder="Message content shown on Android lock-screen and browser desktop banner..."
          style={{ ...obsStyles.input, fontFamily: 'inherit', resize: 'vertical' }}
        />
      </div>

      <div>
        <label style={obsStyles.label}>Delivery Channels</label>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {CHANNEL_OPTIONS.map(({ key, label, color, bg, border }) => {
            const active = selectedChannels.includes(key);
            return (
              <button
                key={key}
                type="button"
                onClick={() =>
                  setSelectedChannels((prev) =>
                    prev.includes(key) ? prev.filter((c) => c !== key) : [...prev, key]
                  )
                }
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '6px 14px',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: `1.5px solid ${active ? border : 'var(--color-border, #e2e8f0)'}`,
                  backgroundColor: active ? bg : 'var(--color-bg-subtle, #f8fafc)',
                  color: active ? color : 'var(--color-text-muted, #94a3b8)',
                }}
              >
                {active && <span style={{ fontSize: '0.65rem' }}>✓</span>}
                {label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() =>
              setSelectedChannels(selectedChannels.length === 3 ? [] : ['sse', 'webpush', 'fcm'])
            }
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              border: '1.5px dashed var(--color-border, #cbd5e1)',
              backgroundColor: 'transparent',
              color: 'var(--color-text-muted, #64748b)',
            }}
          >
            {selectedChannels.length === 3 ? 'Clear All' : 'Select All'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div>
          <label style={obsStyles.label}>Notification Type</label>
          <Select
            value={testType}
            onChange={(val) => setTestType(String(val))}
            options={[
              { value: 'mention', label: 'Mention (@User)' },
              { value: 'alert', label: 'Urgent Alert' },
              { value: 'system', label: 'System Notice' },
              { value: 'ticket', label: 'Support Ticket' },
            ]}
          />
        </div>
        <div>
          <label style={obsStyles.label}>Target Route / Deep Link</label>
          <input
            type="text"
            value={testLink}
            onChange={(e) => setTestLink(e.target.value)}
            placeholder="/#/dashboard or /#/sales"
            style={obsStyles.input}
          />
        </div>
      </div>

      <div>
        <Button
          variant="primary"
          onClick={handleDispatchTest}
          disabled={dispatching || selectedChannels.length === 0}
          style={{ padding: '0.6rem 1.5rem', fontSize: '0.88rem' }}
        >
          {dispatching ? 'Dispatching...' : `🚀 Send via ${selectedChannels.length === 0 ? '—' : selectedChannels.length === 3 ? 'All Channels' : selectedChannels.join(' + ')}`}
        </Button>
      </div>

      {lastDispatchResult && (
        <div style={{ backgroundColor: 'var(--color-bg-subtle, #f8fafc)', border: '1px solid var(--color-border, #e2e8f0)', borderRadius: '10px', padding: '14px 18px' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-primary, #0f172a)', display: 'block', marginBottom: '10px' }}>
            Dispatch Receipt
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {(lastDispatchResult.channel_results || []).map((cr) => (
              <div
                key={cr.channel}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '7px 12px',
                  borderRadius: '7px',
                  backgroundColor: cr.success ? 'var(--color-success-bg, #f0fdf4)' : 'var(--color-danger-bg, #fef2f2)',
                  border: `1px solid ${cr.success ? 'var(--color-border, #e2e8f0)' : 'var(--color-danger-border, #fecaca)'}`,
                  fontSize: '0.78rem',
                }}
              >
                <span style={{ fontWeight: 600, color: 'var(--color-text-primary, #1e293b)' }}>{cr.channel}</span>
                <span style={{ color: cr.success ? 'var(--color-success, #166534)' : 'var(--color-danger, #991b1b)', fontWeight: 700 }}>
                  {cr.success ? 'Sent' : 'Failed'} · {cr.detail}
                </span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '10px', fontSize: '0.72rem', color: 'var(--color-text-muted, #94a3b8)' }}>
            Notification ID: <code>{lastDispatchResult.notification_id}</code>
          </div>
        </div>
      )}
    </div>
  </div>
);
