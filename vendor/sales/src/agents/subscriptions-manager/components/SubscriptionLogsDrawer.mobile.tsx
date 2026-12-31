import React from 'react';
import { MobileBottomBanner } from '@geeksman/core-ui';
import { Clock, User, ArrowRight } from 'lucide-react';
import { SubscriptionLogsDrawerViewProps } from './SubscriptionLogsDrawer.types';

export const SubscriptionLogsDrawerMobile: React.FC<SubscriptionLogsDrawerViewProps> = ({
  isOpen,
  onClose,
  subscription,
  logs,
  loading,
}) => {
  if (!subscription) return null;

  return (
    <MobileBottomBanner
      isOpen={isOpen}
      onClose={onClose}
      title="Subscription Audit Timeline"
      subtitle={`${subscription.subscription_name} (${subscription.license_number})`}
    >
      <div style={{ padding: '8px 0 16px' }}>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[1, 2, 3].map((k) => (
              <div key={k} style={{ height: '64px', borderRadius: '10px', backgroundColor: '#F1F5F9' }} />
            ))}
          </div>
        ) : logs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 16px', color: '#64748B', fontSize: '13px' }}>
            No audit logs recorded for this subscription yet.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {logs.map((log, index) => {
              const dateStr = log.created_at
                ? new Date(log.created_at).toLocaleString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : 'N/A';
              return (
                <div key={log.id || index} style={{ display: 'flex', gap: '10px' }}>
                  <div
                    style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: '50%',
                      backgroundColor: '#EFF6FF',
                      border: '1px solid #BFDBFE',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#2563EB',
                      flexShrink: 0,
                    }}
                  >
                    <Clock size={13} />
                  </div>
                  <div style={{ flex: 1, backgroundColor: '#F8FAFC', borderRadius: '10px', padding: '10px 12px', border: '1px solid #E2E8F0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '2px 6px',
                          borderRadius: '6px',
                          backgroundColor: log.action_type === 'CREATE' ? '#DCFCE7' : '#EFF6FF',
                          color: log.action_type === 'CREATE' ? '#16A34A' : '#2563EB',
                        }}
                      >
                        {log.action_type}
                      </span>
                      <span style={{ fontSize: '10px', color: '#94A3B8' }}>{dateStr}</span>
                    </div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#1E293B', marginTop: '4px' }}>
                      {log.remarks || 'Action recorded'}
                    </div>
                    {log.old_quantity !== undefined && log.new_quantity !== undefined && log.old_quantity !== log.new_quantity && (
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span>Seats: {log.old_quantity}</span>
                        <ArrowRight size={12} />
                        <span style={{ fontWeight: 600, color: '#0F172A' }}>{log.new_quantity}</span>
                      </div>
                    )}
                    {log.created_by && (
                      <div style={{ fontSize: '10px', color: '#94A3B8', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <User size={11} />
                        <span>By: {log.created_by}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </MobileBottomBanner>
  );
};
