import React, { useMemo, useState } from 'react';
import { RefreshCw, Users, FileText, XCircle, Copy, Check, Layers, StickyNote, Building2, User, Calendar } from 'lucide-react';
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
  const [copied, setCopied] = useState(false);

  const parsedMetadata = useMemo(() => {
    const rawMeta = (subscription as any).metadata;
    if (!rawMeta) return {} as Record<string, any>;
    if (typeof rawMeta === 'string') {
      try {
        return JSON.parse(rawMeta) as Record<string, any>;
      } catch {
        return {} as Record<string, any>;
      }
    }
    return rawMeta as Record<string, any>;
  }, [subscription]);

  const shortNotes = subscription.remarks || parsedMetadata.remarks || '';
  const salesPersonName = subscription.sales_person_name || parsedMetadata.sales_person_name || '';
  const competitorName = subscription.competitor_name || parsedMetadata.competitor || '';
  const teamName = subscription.assigned_team_name || parsedMetadata.assigned_team || '';
  const staffName = subscription.assigned_staff_name || '';
  const brandName = parsedMetadata.brand || '';
  const groupName = parsedMetadata.group || '';
  const serviceProvider = parsedMetadata.service_provider || '';

  const handleCopyLicense = () => {
    if (subscription.license_number) {
      navigator.clipboard.writeText(subscription.license_number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const validity = useMemo(() => {
    const start = subscription.start_date ? new Date(subscription.start_date).getTime() : Date.now();
    const end = subscription.end_date ? new Date(subscription.end_date).getTime() : Date.now();
    const now = Date.now();
    const totalDays = Math.max(1, Math.round((end - start) / (1000 * 3600 * 24)));
    const remainingDays = Math.max(0, Math.round((end - now) / (1000 * 3600 * 24)));
    const percentRemaining = Math.min(100, Math.max(0, Math.round((remainingDays / totalDays) * 100)));
    const fmt = (d?: string) => (d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A');

    return {
      remainingDays,
      percentRemaining,
      startDateFormatted: fmt(subscription.start_date),
      endDateFormatted: fmt(subscription.end_date),
    };
  }, [subscription.start_date, subscription.end_date]);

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
    <div className="sub-op-card sub-voucher-card" style={style}>
      {/* Sender Header Row */}
      <div className="sub-voucher-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div className="sub-voucher-org-icon">
            <Contacts3DIcon size={18} />
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
              {subscription.customer_name || subscription.organisation_name || 'Customer Organization'}
            </div>
            <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 500 }}>
              ID: {subscription.customer_id?.slice(0, 12)}...
            </div>
          </div>
        </div>
        {statusBadge}
      </div>

      {/* Plan Banner */}
      <div className="sub-voucher-plan-banner">
        <div className="sub-voucher-plan-icon">
          <Subscription3DIcon size={20} />
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
            {subscription.subscription_name}
          </div>
          <div style={{ fontSize: '11px', color: '#64748B', fontFamily: 'monospace', fontWeight: 600, marginTop: '2px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span>License: {subscription.license_number}</span>
            <button type="button" onClick={handleCopyLicense} className="sub-voucher-copy-btn" title="Copy License Key">
              {copied ? <Check size={11} /> : <Copy size={11} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            {subscription.business_code && <span className="sub-voucher-branch-pill">{subscription.business_code}</span>}
          </div>
        </div>
      </div>

      {/* Side-by-side Metric Tiles */}
      <div className="sub-voucher-metrics">
        <div className="sub-voucher-tile-green">
          <div style={{ fontSize: '10px', fontWeight: 700, color: '#166534', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
            Licensed Rate & Seats
          </div>
          <div style={{ fontSize: '16px', fontWeight: 700, color: '#15803D', marginTop: '4px' }}>{formattedRate}</div>
          <div style={{ fontSize: '11px', color: '#166534', fontWeight: 600, marginTop: '2px' }}>
            {subscription.quantity || 1} Primary Seats
            {subscription.resources && subscription.resources.length > 0 && (
              <span> + {subscription.resources.reduce((acc, r) => acc + (r.purchased_headroom || 0), 0)} Addons</span>
            )}
          </div>
        </div>

        <div className="sub-voucher-tile-blue">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '10px', fontWeight: 700, color: '#1E40AF', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Validity Period
            </span>
            <span style={{ fontSize: '11px', fontWeight: 700, color: validity.remainingDays < 30 ? '#DC2626' : '#2563EB' }}>
              {validity.remainingDays}d left
            </span>
          </div>
          <div style={{ height: '6px', backgroundColor: '#DBEAFE', borderRadius: '3px', margin: '6px 0', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${validity.percentRemaining}%`, backgroundColor: validity.remainingDays < 30 ? '#EF4444' : '#007AFF', borderRadius: '3px' }} />
          </div>
          <div style={{ fontSize: '10px', color: '#3B82F6', fontWeight: 500 }}>
            {validity.startDateFormatted} → {validity.endDateFormatted}
          </div>
        </div>
      </div>

      {/* Pricing & Tax Breakdown */}
      <div className="sub-voucher-section">
        <div className="sub-voucher-section-title">
          <Pricing3DIcon size={15} />
          <span>Pricing & Tax Details</span>
        </div>
        <div className="sub-voucher-grid-3">
          <div>
            <div style={{ color: '#64748B', fontSize: '10px' }}>Base Unit Price</div>
            <strong style={{ color: '#0F172A' }}>₹{Number(subscription.unit_price || 0).toLocaleString('en-IN')}</strong>
          </div>
          <div>
            <div style={{ color: '#64748B', fontSize: '10px' }}>Renewal Locked</div>
            <strong style={{ color: '#0F172A' }}>₹{Number(subscription.renewal_price || 0).toLocaleString('en-IN')}</strong>
          </div>
          <div>
            <div style={{ color: '#64748B', fontSize: '10px' }}>GST Rates</div>
            <strong style={{ color: '#0F172A' }}>
              {Number(subscription.igst_rate) > 0
                ? `IGST ${subscription.igst_rate}%`
                : `CGST ${subscription.cgst_rate || 0}% + SGST ${subscription.sgst_rate || 0}%`}
            </strong>
          </div>
        </div>
      </div>

      {/* Resource Entitlements / Addon Quotas */}
      {subscription.resources && subscription.resources.length > 0 && (
        <div className="sub-voucher-section">
          <div className="sub-voucher-section-title">
            <Layers size={14} color="#2563EB" />
            <span>Resource Allocations & Addons</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {subscription.resources.map((res: any, idx: number) => (
              <div key={res.id || res.resource_code || idx} className="sub-voucher-resource-row">
                <span style={{ fontWeight: 700, color: '#1E293B' }}>{res.display_name || res.resource_code || 'Resource'}</span>
                <div style={{ display: 'flex', gap: '10px', color: '#475569' }}>
                  <span>Included: <strong style={{ color: '#0F172A' }}>{res.included_qty ?? res.included_quantity ?? 0}</strong></span>
                  <span>Addon: <strong style={{ color: '#0F172A' }}>{res.purchased_headroom ?? 0}</strong></span>
                  <span>Active: <strong style={{ color: '#2563EB' }}>{res.active_qty ?? res.active_quantity ?? 0}</strong></span>
                  {Number(res.addon_purchase_rate) > 0 && (
                    <span>Rate: <strong style={{ color: '#15803D' }}>₹{Number(res.addon_purchase_rate).toLocaleString('en-IN')}</strong></span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Short Notes / Remarks */}
      <div data-testid="subscription-short-notes" className={shortNotes ? 'sub-voucher-notes' : 'sub-voucher-notes-empty'}>
        <div className="sub-voucher-section-title" style={{ marginBottom: '4px', color: shortNotes ? '#92400E' : '#475569' }}>
          <StickyNote size={13} color={shortNotes ? '#D97706' : '#64748B'} />
          <span>Short Notes & Remarks</span>
        </div>
        <div style={{ fontSize: '12px', color: shortNotes ? '#78350F' : '#94A3B8', lineHeight: 1.45, whiteSpace: 'pre-wrap' }}>
          {shortNotes || 'No short notes or remarks recorded.'}
        </div>
      </div>

      {/* Additional Details Grid */}
      <div data-testid="subscription-additional-details" className="sub-voucher-section">
        <div className="sub-voucher-section-title">
          <Calendar size={13} color="#475569" />
          <span>Additional Details</span>
        </div>
        <div className="sub-voucher-grid-2">
          <div>
            <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px' }}>
              <HR3DIcon size={12} /> Assigned Team
            </span>
            <strong style={{ color: '#0F172A' }}>{teamName || 'Unassigned'}</strong>
          </div>
          <div>
            <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px' }}>
              <Users size={12} /> Assigned Staff
            </span>
            <strong style={{ color: '#0F172A' }}>{staffName || 'Unassigned'}</strong>
          </div>
          <div>
            <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px' }}>
              <User size={12} /> Sales Person
            </span>
            <strong style={{ color: '#0F172A' }}>{salesPersonName || '-'}</strong>
          </div>
          <div>
            <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px' }}>
              <Building2 size={12} /> Competitor
            </span>
            <strong style={{ color: '#0F172A' }}>{competitorName || '-'}</strong>
          </div>
          {brandName && (
            <div>
              <span style={{ color: '#64748B', display: 'block', fontSize: '10px' }}>Brand</span>
              <strong style={{ color: '#0F172A' }}>{brandName}</strong>
            </div>
          )}
          {groupName && (
            <div>
              <span style={{ color: '#64748B', display: 'block', fontSize: '10px' }}>Group</span>
              <strong style={{ color: '#0F172A' }}>{groupName}</strong>
            </div>
          )}
          {serviceProvider && (
            <div>
              <span style={{ color: '#64748B', display: 'block', fontSize: '10px' }}>Service Provider</span>
              <strong style={{ color: '#0F172A' }}>{serviceProvider}</strong>
            </div>
          )}
        </div>
      </div>

      {/* Quick Operational Action Toolbar */}
      <div className="sub-voucher-actions">
        {onRenew && (
          <button type="button" onClick={() => onRenew(subscription)} className="sub-voucher-btn-primary">
            <RefreshCw size={13} />
            <span>Renew</span>
          </button>
        )}
        {onAssign && (
          <button type="button" onClick={() => onAssign(subscription)} className="sub-voucher-btn-secondary">
            <Users size={13} />
            <span>Assign Staff</span>
          </button>
        )}
        {onViewLogs && (
          <button type="button" onClick={() => onViewLogs(subscription)} className="sub-voucher-btn-secondary">
            <FileText size={13} />
            <span>View Logs</span>
          </button>
        )}
        {onCancel && subscription.status !== 'CANCELLED' && (
          <button type="button" onClick={() => onCancel(subscription)} className="sub-voucher-btn-danger">
            <XCircle size={13} />
            <span>Cancel</span>
          </button>
        )}
      </div>
    </div>
  );
};
