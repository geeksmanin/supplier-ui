import React from 'react';
import { Subscription3DIcon } from '@geeksman/core-ui';
import { SubscriptionKpis } from '../../../hooks/useSubscriptionManagement';

export interface EphemeralSubscriptionKpiCardProps {
  kpis: SubscriptionKpis;
  onNewSubscription?: () => void;
  style?: React.CSSProperties;
}

export const EphemeralSubscriptionKpiCard: React.FC<EphemeralSubscriptionKpiCardProps> = ({
  kpis,
  onNewSubscription,
  style,
}) => {
  const formattedMrv = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(kpis.mrvTotal || 0);

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '14px',
        border: '1px solid rgba(0, 0, 0, 0.08)',
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
        padding: '14px 16px',
        margin: '10px 16px',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontStyle: 'normal',
        ...style,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '9px',
              backgroundColor: '#EFF6FF',
              border: '1px solid #DBEAFE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Subscription3DIcon size={20} />
          </div>
          <div>
            <h4 style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: '#0F172A', fontStyle: 'normal' }}>
              Live Subscriptions Health
            </h4>
            <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 500, fontStyle: 'normal' }}>
              Real-time recurring license portfolio
            </span>
          </div>
        </div>

        {onNewSubscription && (
          <button
            type="button"
            onClick={onNewSubscription}
            style={{
              backgroundColor: '#007AFF',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '8px',
              padding: '6px 12px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              boxShadow: '0 1px 4px rgba(0, 122, 255, 0.25)',
              fontStyle: 'normal',
            }}
          >
            + New Subscription
          </button>
        )}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '8px',
          paddingTop: '8px',
          borderTop: '1px solid #F1F5F9',
        }}
      >
        <div style={{ textAlign: 'center', padding: '4px' }}>
          <div style={{ fontSize: '10px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.4px', fontStyle: 'normal' }}>
            Active
          </div>
          <div style={{ fontSize: '16px', fontWeight: 700, color: '#16A34A', marginTop: '2px', fontStyle: 'normal' }}>
            {kpis.totalActive || 0}
          </div>
        </div>

        <div style={{ textAlign: 'center', padding: '4px', borderLeft: '1px solid #F1F5F9', borderRight: '1px solid #F1F5F9' }}>
          <div style={{ fontSize: '10px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.4px', fontStyle: 'normal' }}>
            MRV Value
          </div>
          <div style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A', marginTop: '2px', fontStyle: 'normal' }}>
            {formattedMrv}
          </div>
        </div>

        <div style={{ textAlign: 'center', padding: '4px' }}>
          <div style={{ fontSize: '10px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.4px', fontStyle: 'normal' }}>
            Expiring &lt;30d
          </div>
          <div style={{ fontSize: '16px', fontWeight: 700, color: kpis.expiringCount > 0 ? '#CA8A04' : '#64748B', marginTop: '2px', fontStyle: 'normal' }}>
            {kpis.expiringCount || 0}
          </div>
        </div>
      </div>
    </div>
  );
};
