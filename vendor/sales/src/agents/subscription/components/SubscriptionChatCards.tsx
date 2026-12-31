import React from 'react';
import { Copy, Check, ShieldCheck, Key, Users, RefreshCw } from 'lucide-react';
import { CustomerSubscriptionItem } from '../hooks/useSubscriptionAgent';

export interface SubscriptionListCardProps {
  subsLoading: boolean;
  subscriptions: CustomerSubscriptionItem[];
  copiedId: string | null;
  renewing: boolean;
  onCopyLicense: (key: string, id: string) => void;
  onRenew: (sub: CustomerSubscriptionItem) => void;
}

export const SubscriptionListCard: React.FC<SubscriptionListCardProps> = ({
  subsLoading,
  subscriptions,
  copiedId,
  renewing,
  onCopyLicense,
  onRenew,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '4px' }}>
      {subsLoading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[1, 2].map((k) => (
            <div key={k} style={{ height: '72px', borderRadius: '10px', backgroundColor: '#f1f5f9' }} />
          ))}
        </div>
      ) : subscriptions.length === 0 ? (
        <div style={{ padding: '10px', color: '#64748b', fontSize: '13px' }}>
          No subscriptions found.
        </div>
      ) : (
        subscriptions.map((sub) => (
          <div
            key={sub.id}
            style={{
              backgroundColor: '#f8fafc',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
                  {sub.subscription_name}
                </div>
                <div style={{ fontSize: '11px', color: '#16a34a', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                  <ShieldCheck size={12} />
                  <span>{sub.status}</span>
                </div>
              </div>

              <div style={{ fontSize: '12px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Users size={12} />
                <span>{sub.quantity} Seats</span>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#ffffff',
                border: '1px dashed #cbd5e1',
                borderRadius: '8px',
                padding: '6px 10px',
                fontSize: '11px',
                fontFamily: 'monospace',
                color: '#334155',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0, overflow: 'hidden' }}>
                <Key size={12} color="#64748b" />
                <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                  {sub.license_number}
                </span>
              </div>
              <button
                onClick={() => onCopyLicense(sub.license_number, sub.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '2px 4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  color: copiedId === sub.id ? '#16a34a' : '#008069',
                  fontWeight: 600,
                }}
              >
                {copiedId === sub.id ? <Check size={12} /> : <Copy size={12} />}
                <span>{copiedId === sub.id ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
              <span style={{ fontSize: '11px', color: '#64748b' }}>
                Valid till: {new Date(sub.end_date).toLocaleDateString()}
              </span>

              <button
                onClick={() => onRenew(sub)}
                disabled={renewing}
                style={{
                  backgroundColor: '#008069',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '4px 10px',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: renewing ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <RefreshCw size={11} />
                <span>Renew</span>
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};
