import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import type { AdminDeviceItem, TestDispatchResult, UserDirectoryEntry } from './NotificationObservabilityPage.types';

interface NotificationObservabilityTestTabProps {
  devices: AdminDeviceItem[];
  userDirectory: Record<string, UserDirectoryEntry>;
  targetUserId: string;
  setTargetUserId: (val: string) => void;
  testTitle: string;
  setTestTitle: (val: string) => void;
  testBody: string;
  setTestBody: (val: string) => void;
  testType: string;
  setTestType: (val: string) => void;
  testLink: string;
  setTestLink: (val: string) => void;
  selectedChannels: string[];
  setSelectedChannels: React.Dispatch<React.SetStateAction<string[]>>;
  dispatching: boolean;
  lastDispatchResult: TestDispatchResult | null;
  onDispatch: () => void;
}

export const NotificationObservabilityTestTab: React.FC<NotificationObservabilityTestTabProps> = ({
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
  onDispatch,
}) => {
  const toggleChannel = (ch: string) => {
    setSelectedChannels((prev) => (prev.includes(ch) ? prev.filter((c) => c !== ch) : [...prev, ch]));
  };

  return (
    <div style={{ maxWidth: '720px', backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.75rem 2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
      <div style={{ marginBottom: '1.25rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#0f172a', margin: '0 0 4px 0' }}>
          Multi-Channel Live Notification Dispatcher
        </h3>
        <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0 }}>
          Broadcasts simultaneously to live SSE web stream, Firebase Native Push (FCM), and WebPush service workers.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
            Recipient User ID *
          </label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Select
              value={targetUserId}
              onChange={(val) => setTargetUserId(val)}
              options={[
                { value: '', label: '— Select a Recipient —' },
                ...devices.map((d) => {
                  const u = userDirectory[d.user_id];
                  const name = u?.name || d.user_name || d.user_id;
                  const email = u?.email || d.user_email || '';
                  return {
                    value: d.user_id,
                    label: `${name}${email ? ` (${email})` : ''} • ${d.platform}`,
                  };
                }),
              ]}
            />
            <input
              type="text"
              value={targetUserId}
              onChange={(e) => setTargetUserId(e.target.value)}
              placeholder="Or enter User ID directly (UUID)"
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
            />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
            Title *
          </label>
          <input
            type="text"
            value={testTitle}
            onChange={(e) => setTestTitle(e.target.value)}
            style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem', boxSizing: 'border-box' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
            Message Body *
          </label>
          <textarea
            value={testBody}
            onChange={(e) => setTestBody(e.target.value)}
            rows={3}
            style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem', boxSizing: 'border-box' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>Type</label>
            <input
              type="text"
              value={testType}
              onChange={(e) => setTestType(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.84rem', boxSizing: 'border-box' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>Route / Link</label>
            <input
              type="text"
              value={testLink}
              onChange={(e) => setTestLink(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.84rem', boxSizing: 'border-box' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {['sse', 'webpush', 'fcm'].map((ch) => (
            <label key={ch} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.84rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={selectedChannels.includes(ch)} onChange={() => toggleChannel(ch)} />
              <span>{ch.toUpperCase()}</span>
            </label>
          ))}
        </div>

        <Button variant="primary" onClick={onDispatch} disabled={dispatching}>
          {dispatching ? 'Dispatching...' : 'Dispatch Test Notification'}
        </Button>

        {lastDispatchResult && (
          <div style={{ marginTop: '0.75rem', padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '6px' }}>
              Dispatch Results ({lastDispatchResult.notification_id})
            </div>
            {(lastDispatchResult.channel_results || []).map((cr, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '4px 0' }}>
                <span>{cr.channel}</span>
                <span style={{ color: cr.success ? '#166534' : '#991b1b', fontWeight: 600 }}>
                  {cr.success ? 'Sent' : 'Failed'}: {cr.detail}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
