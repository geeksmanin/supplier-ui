import React, { useState, useEffect } from 'react';
import { X, Clock, FileText, User, ArrowRight, Loader2 } from 'lucide-react';
import { SubscriptionItem, SubscriptionLog } from '../../../hooks/useSubscriptionManagement';

export interface SubscriptionLogsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: SubscriptionItem | null;
  fetchSubscriptionLogs: (id: string) => Promise<SubscriptionLog[]>;
}

export const SubscriptionLogsDrawer: React.FC<SubscriptionLogsDrawerProps> = ({
  isOpen,
  onClose,
  subscription,
  fetchSubscriptionLogs,
}) => {
  const [logs, setLogs] = useState<SubscriptionLog[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && subscription?.id) {
      setLoading(true);
      fetchSubscriptionLogs(subscription.id)
        .then((data) => setLogs(data))
        .finally(() => setLoading(false));
    }
  }, [isOpen, subscription, fetchSubscriptionLogs]);

  if (!isOpen || !subscription) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        backdropFilter: 'blur(4px)',
        zIndex: 9999,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '460px',
          maxWidth: '100%',
          height: '100%',
          backgroundColor: '#FFFFFF',
          boxShadow: '-4px 0 24px rgba(0, 0, 0, 0.15)',
          display: 'flex',
          flexDirection: 'column',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          fontStyle: 'normal',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#0F172A', fontStyle: 'normal' }}>
              Subscription Audit Timeline
            </h3>
            <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 500, fontStyle: 'normal' }}>
              {subscription.subscription_name} ({subscription.license_number})
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Logs"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '8px',
              color: '#64748B',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Timeline Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '200px', gap: '8px' }}>
              <Loader2 className="animate-spin" size={24} color="#007AFF" />
              <span style={{ fontSize: '12px', color: '#64748B' }}>Loading audit logs...</span>
            </div>
          ) : logs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 16px', color: '#64748B', fontSize: '13px' }}>
              No audit logs recorded for this subscription yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', position: 'relative' }}>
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
                  <div
                    key={log.id || index}
                    style={{
                      display: 'flex',
                      gap: '12px',
                      position: 'relative',
                    }}
                  >
                    <div
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        backgroundColor: '#EFF6FF',
                        border: '1px solid #BFDBFE',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#2563EB',
                        fontSize: '11px',
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      <Clock size={14} />
                    </div>

                    <div
                      style={{
                        flex: 1,
                        backgroundColor: '#F8FAFC',
                        borderRadius: '10px',
                        padding: '12px 14px',
                        border: '1px solid #E2E8F0',
                      }}
                    >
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
      </div>
    </div>
  );
};
