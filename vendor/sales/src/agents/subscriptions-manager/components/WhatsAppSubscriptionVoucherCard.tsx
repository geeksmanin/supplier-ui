import React, { useMemo } from 'react';
import { RefreshCw, Users, FileText, XCircle, CheckCircle, Clock, ShieldCheck, Key, ArrowRight, UserCheck } from 'lucide-react';
import { Subscription3DIcon, Contacts3DIcon, HR3DIcon, Pricing3DIcon } from '@geeksman/core-ui';
import { computeGSTBreakdown } from '../../../utils/gst';
import { SubscriptionItem } from '../../../hooks/useSubscriptionManagement';

export interface WhatsAppSubscriptionVoucherCardProps {
  subscription: SubscriptionItem;
  onRenew?: (sub: SubscriptionItem) => void;
  onAssign?: (sub: SubscriptionItem) => void;
  onViewLogs?: (sub: SubscriptionItem) => void;
  onCancel?: (sub: SubscriptionItem) => void;
  style?: React.CSSProperties;
}

export const WhatsAppSubscriptionVoucherCard: React.FC<WhatsAppSubscriptionVoucherCardProps> = ({
  subscription,
  onRenew,
  onAssign,
  onViewLogs,
  onCancel,
  style,
}) => {
  // Compute validity days remaining and percentage
  const validity = useMemo(() => {
    const start = subscription.start_date ? new Date(subscription.start_date).getTime() : Date.now();
    const end = subscription.end_date ? new Date(subscription.end_date).getTime() : Date.now();
    const now = Date.now();
    const totalDays = Math.max(1, Math.round((end - start) / (1000 * 3600 * 24)));
    const remainingDays = Math.max(0, Math.round((end - now) / (1000 * 3600 * 24)));
    const percentRemaining = Math.min(100, Math.max(0, Math.round((remainingDays / totalDays) * 100)));

    return {
      totalDays,
      remainingDays,
      percentRemaining,
      startDateFormatted: subscription.start_date ? new Date(subscription.start_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A',
      endDateFormatted: subscription.end_date ? new Date(subscription.end_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A',
    };
  }, [subscription.start_date, subscription.end_date]);

  // Compute total rate
  const formattedRate = useMemo(() => {
    const base = (Number(subscription.unit_price) || 0) * (Number(subscription.quantity) || 1);
    const total = computeGSTBreakdown(
      base,
      subscription.cgst_rate,
      subscription.sgst_rate,
      subscription.igst_rate
    ).totalAmount;
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(total);
  }, [subscription.unit_price, subscription.quantity, subscription.cgst_rate, subscription.sgst_rate, subscription.igst_rate]);

  const statusBadge = useMemo(() => {
    switch (subscription.status) {
      case 'ACTIVE':
        return <span className="sub-op-badge-active">ACTIVE</span>;
      case 'EXPIRING':
        return <span className="sub-op-badge-expiring">EXPIRING SOON</span>;
      case 'EXPIRED':
        return <span className="sub-op-badge-expired">EXPIRED</span>;
      case 'CANCELLED':
        return <span className="sub-op-badge-cancelled">CANCELLED</span>;
      default:
        return <span className="sub-op-badge-active">{subscription.status}</span>;
    }
  }, [subscription.status]);

  return (
    <div
      className="sub-op-card"
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '16px',
        border: '1px solid rgba(0, 0, 0, 0.08)',
        boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
        padding: '16px 18px',
        maxWidth: '560px',
        width: '100%',
        margin: '12px auto',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontStyle: 'normal',
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {/* Sender Header Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: '10px',
          borderBottom: '1px solid #F1F5F9',
          marginBottom: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              backgroundColor: '#EFF6FF',
              border: '1px solid #DBEAFE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Contacts3DIcon size={18} />
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', fontStyle: 'normal' }}>
              {subscription.customer_name || subscription.organisation_name || 'Customer Organization'}
            </div>
            <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 500, fontStyle: 'normal' }}>
              ID: {subscription.customer_id?.slice(0, 12)}...
            </div>
          </div>
        </div>

        {statusBadge}
      </div>

      {/* Plan Banner */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          backgroundColor: '#F8FAFC',
          borderRadius: '10px',
          padding: '10px 12px',
          marginBottom: '12px',
          border: '1px solid #E2E8F0',
        }}
      >
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Subscription3DIcon size={20} />
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', fontStyle: 'normal' }}>
            {subscription.subscription_name}
          </div>
          <div style={{ fontSize: '11px', color: '#64748B', fontFamily: 'monospace', fontWeight: 600, marginTop: '2px', fontStyle: 'normal' }}>
            License: {subscription.license_number}
          </div>
        </div>
      </div>

      {/* Side-by-side Metric Tiles */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
        {/* Rate & Seats Tile */}
        <div
          style={{
            backgroundColor: '#F0FDF4',
            borderRadius: '12px',
            border: '1px solid #DCFCE7',
            padding: '10px 12px',
          }}
        >
          <div style={{ fontSize: '10px', fontWeight: 700, color: '#166534', textTransform: 'uppercase', letterSpacing: '0.4px', fontStyle: 'normal' }}>
            Licensed Rate & Seats
          </div>
          <div style={{ fontSize: '16px', fontWeight: 700, color: '#15803D', marginTop: '4px', fontStyle: 'normal' }}>
            {formattedRate}
          </div>
          <div style={{ fontSize: '11px', color: '#166534', fontWeight: 600, marginTop: '2px', fontStyle: 'normal' }}>
            {subscription.quantity || 1} Primary Seats
            {subscription.resources && subscription.resources.length > 0 && (
              <span> + {subscription.resources.reduce((acc, r) => acc + (r.purchased_headroom || 0), 0)} Addons</span>
            )}
          </div>
        </div>

        {/* Validity & Progress Tile */}
        <div
          style={{
            backgroundColor: '#EFF6FF',
            borderRadius: '12px',
            border: '1px solid #DBEAFE',
            padding: '10px 12px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '10px', fontWeight: 700, color: '#1E40AF', textTransform: 'uppercase', letterSpacing: '0.4px', fontStyle: 'normal' }}>
              Validity Period
            </span>
            <span style={{ fontSize: '11px', fontWeight: 700, color: validity.remainingDays < 30 ? '#DC2626' : '#2563EB', fontStyle: 'normal' }}>
              {validity.remainingDays}d left
            </span>
          </div>

          <div
            style={{
              height: '6px',
              backgroundColor: '#DBEAFE',
              borderRadius: '3px',
              marginTop: '6px',
              marginBottom: '6px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${validity.percentRemaining}%`,
                backgroundColor: validity.remainingDays < 30 ? '#EF4444' : '#007AFF',
                borderRadius: '3px',
                transition: 'width 0.3s ease',
              }}
            />
          </div>

          <div style={{ fontSize: '10px', color: '#3B82F6', fontWeight: 500, fontStyle: 'normal' }}>
            Valid until {validity.endDateFormatted}
          </div>
        </div>
      </div>

      {/* Staff & Team Tag */}
      {(subscription.assigned_staff_name || subscription.assigned_team_name) && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 10px',
            borderRadius: '8px',
            backgroundColor: '#F8FAFC',
            border: '1px solid #F1F5F9',
            marginBottom: '12px',
            fontSize: '11px',
            color: '#475569',
            fontStyle: 'normal',
          }}
        >
          <HR3DIcon size={16} />
          <span>Assigned to: <strong>{subscription.assigned_staff_name || 'Staff Member'}</strong> ({subscription.assigned_team_name || 'Sales Team'})</span>
        </div>
      )}

      {/* Quick Operational Action Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          paddingTop: '10px',
          borderTop: '1px solid #F1F5F9',
          overflowX: 'auto',
        }}
      >
        {onRenew && (
          <button
            type="button"
            onClick={() => onRenew(subscription)}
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
              boxShadow: '0 1px 4px rgba(0, 122, 255, 0.2)',
              fontStyle: 'normal',
            }}
          >
            <RefreshCw size={13} />
            <span>Renew</span>
          </button>
        )}

        {onAssign && (
          <button
            type="button"
            onClick={() => onAssign(subscription)}
            style={{
              backgroundColor: '#F1F5F9',
              color: '#334155',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              padding: '6px 12px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontStyle: 'normal',
            }}
          >
            <UserCheck size={13} />
            <span>Assign Staff</span>
          </button>
        )}

        {onViewLogs && (
          <button
            type="button"
            onClick={() => onViewLogs(subscription)}
            style={{
              backgroundColor: '#F1F5F9',
              color: '#334155',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              padding: '6px 12px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontStyle: 'normal',
            }}
          >
            <FileText size={13} />
            <span>View Logs</span>
          </button>
        )}

        {onCancel && subscription.status !== 'CANCELLED' && (
          <button
            type="button"
            onClick={() => onCancel(subscription)}
            style={{
              backgroundColor: '#FFF1F2',
              color: '#E11D48',
              border: '1px solid #FFE4E6',
              borderRadius: '8px',
              padding: '6px 12px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              marginLeft: 'auto',
              fontStyle: 'normal',
            }}
          >
            <XCircle size={13} />
            <span>Cancel</span>
          </button>
        )}
      </div>
    </div>
  );
};
