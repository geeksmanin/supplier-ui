import React from 'react';
import { Button } from '@geeksman/core-ui';
import { RefreshCw, Users, Building } from 'lucide-react';

interface SubscriptionFormRenewalBoxProps {
  variant: 'desktop' | 'mobile';
  resources: any[];
  quantity: number;
  onOpenRenewModal: () => void;
}

export const SubscriptionFormRenewalBox: React.FC<SubscriptionFormRenewalBoxProps> = ({
  variant,
  resources,
  quantity,
  onOpenRenewModal,
}) => {
  const isMobile = variant === 'mobile';

  return (
    <div style={{
      backgroundColor: '#eff6ff',
      border: '1.5px solid #bfdbfe',
      borderRadius: isMobile ? '10px' : '9px',
      padding: isMobile ? '0.75rem' : '0.75rem 1rem',
      display: isMobile ? 'flex' : undefined,
      flexDirection: isMobile ? 'column' : undefined,
      gap: isMobile ? '0.5rem' : undefined,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: isMobile ? 0 : '0.6rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {!isMobile && (
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: 'rgba(37, 99, 235, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb' }}>
              <RefreshCw size={16} />
            </div>
          )}
          <div>
            <div style={{ fontSize: isMobile ? '0.82rem' : '0.85rem', fontWeight: 800, color: '#1e293b' }}>
              {isMobile ? 'Quota & Renewal Management' : 'Subscription Capacity & Renewal Management'}
            </div>
            {!isMobile && (
              <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '1px' }}>
                Seats within purchased headroom can be re-activated at renewal rate
              </div>
            )}
          </div>
        </div>
        <Button
          variant="primary"
          onClick={onOpenRenewModal}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: isMobile ? '4px' : '5px',
            fontWeight: 800,
            padding: isMobile ? '0.3rem 0.65rem' : '0.35rem 0.85rem',
            fontSize: isMobile ? '0.72rem' : '0.78rem',
          }}
        >
          <RefreshCw size={isMobile ? 12 : 13} />
          {isMobile ? 'Renew' : 'Renew / Adjust Quota'}
        </Button>
      </div>

      {resources.length > 0 ? (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: isMobile ? '0.7rem' : '0.75rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'rgba(255,255,255,0.7)', borderBottom: '1px solid #bfdbfe', textAlign: 'left' }}>
                <th style={{ padding: isMobile ? '0.25rem 0.4rem' : '0.35rem 0.6rem', fontWeight: 700, color: '#475569' }}>Resource</th>
                <th style={{ padding: isMobile ? '0.25rem 0.4rem' : '0.35rem 0.6rem', fontWeight: 700, color: '#475569', textAlign: 'center' }}>{isMobile ? 'Incl.' : 'Included'}</th>
                <th style={{ padding: isMobile ? '0.25rem 0.4rem' : '0.35rem 0.6rem', fontWeight: 700, color: '#475569', textAlign: 'center' }}>{isMobile ? 'Hdroom' : 'Headroom'}</th>
                <th style={{ padding: isMobile ? '0.25rem 0.4rem' : '0.35rem 0.6rem', fontWeight: 700, color: '#475569', textAlign: 'center' }}>{isMobile ? 'Active' : 'Active Now'}</th>
                <th style={{ padding: isMobile ? '0.25rem 0.4rem' : '0.35rem 0.6rem', fontWeight: 700, color: '#059669', textAlign: 'center' }}>{isMobile ? 'Reactivate' : 'Available to Re-activate'}</th>
              </tr>
            </thead>
            <tbody>
              {resources.map(r => {
                const isUser = r.resource_type?.toUpperCase() === 'USER';
                const Icon = isUser ? Users : Building;
                const canReactivate = Math.max(0, (r.included_quantity + r.purchased_headroom) - r.active_quantity);
                return (
                  <tr key={r.resource_type} style={{ borderBottom: '1px solid rgba(191,219,254,0.5)' }}>
                    <td style={{ padding: isMobile ? '0.25rem 0.4rem' : '0.35rem 0.6rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '4px' : '5px' }}>
                        <Icon size={isMobile ? 11 : 12} style={{ color: isUser ? '#2563eb' : '#059669' }} />
                        <span style={{ fontWeight: 700, color: '#1e293b' }}>{r.display_name}</span>
                        {!isMobile && (r.addon_renewal_rate > 0 || r.addon_purchase_rate > 0) && (
                          <span style={{ fontSize: '0.65rem', color: '#1d4ed8', backgroundColor: '#eff6ff', padding: '1px 5px', borderRadius: '4px', border: '1px solid #bfdbfe' }}>
                            Ren: ₹{r.addon_renewal_rate} | Pur: ₹{r.addon_purchase_rate}
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: isMobile ? '0.25rem 0.4rem' : '0.35rem 0.6rem', textAlign: 'center', color: '#334155', fontWeight: isMobile ? undefined : 600 }}>{r.included_quantity}</td>
                    <td style={{ padding: isMobile ? '0.25rem 0.4rem' : '0.35rem 0.6rem', textAlign: 'center', color: '#334155', fontWeight: isMobile ? undefined : 600 }}>{r.purchased_headroom}</td>
                    <td style={{ padding: isMobile ? '0.25rem 0.4rem' : '0.35rem 0.6rem', textAlign: 'center' }}>
                      <span style={{ fontWeight: 800, color: '#1e293b', backgroundColor: '#dbeafe', padding: isMobile ? '1px 6px' : '1px 8px', borderRadius: isMobile ? '3px' : '4px' }}>
                        {r.active_quantity}
                      </span>
                    </td>
                    <td style={{ padding: isMobile ? '0.25rem 0.4rem' : '0.35rem 0.6rem', textAlign: 'center' }}>
                      {canReactivate > 0 ? (
                        <span style={{ fontWeight: 700, color: '#059669', backgroundColor: '#dcfce7', padding: isMobile ? '1px 6px' : '1px 8px', borderRadius: isMobile ? '3px' : '4px' }}>
                          {isMobile ? canReactivate : `${canReactivate} (renewal rate)`}
                        </span>
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: isMobile ? undefined : '0.68rem' }}>—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ fontSize: isMobile ? '0.72rem' : '0.75rem', color: '#64748b' }}>
          Active Seats: {quantity} License(s)
        </div>
      )}
    </div>
  );
};
