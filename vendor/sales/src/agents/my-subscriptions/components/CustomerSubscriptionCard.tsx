import React, { useState, useMemo } from 'react';
import {
  Copy,
  Check,
  RefreshCw,
  Key,
  Users,
  Eye,
  EyeOff,
  LifeBuoy,
  FileText,
  Calendar,
  Sparkles,
  ShieldCheck,
  Building2,
  ShoppingBag,
} from 'lucide-react';
import { Subscription3DIcon, useToast, resolveMediaUrl } from '@geeksman/core-ui';
import { SubscriptionItem } from '../../../hooks/useSubscriptionManagement';
import {
  getEffectiveSubscriptionStatus,
  isSubscriptionRenewalVisible,
  resolveSubscriptionOrg,
} from '../CustomerSubscriptionsAgent.types';
import {
  SubscriptionListItem,
  SubscriptionListItemProps,
  calculateValidity,
  maskLicenseKey,
} from './SubscriptionListItem';
import '../CustomerSubscriptionsWorkspace.css';

export { SubscriptionListItem };
export type { SubscriptionListItemProps };

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export interface SubscriptionDetailCanvasProps {
  subscription: SubscriptionItem;
  organisations?: any[];
  onRenew?: (sub: SubscriptionItem) => void;
  onAddOn?: (sub: SubscriptionItem) => void;
  style?: React.CSSProperties;
}

export interface CustomerSubscriptionCardProps extends SubscriptionDetailCanvasProps {}

/* -------------------------------------------------------------------------- */
/* Subscription Detail Canvas (Right Pane & Mobile Detail View)               */
/* -------------------------------------------------------------------------- */

export const SubscriptionDetailCanvas: React.FC<SubscriptionDetailCanvasProps> = ({
  subscription,
  organisations,
  onRenew,
  onAddOn,
  style,
}) => {
  const { showToast } = useToast();
  const [revealKey, setRevealKey] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  const owningOrg = useMemo(
    () => resolveSubscriptionOrg(subscription, organisations),
    [organisations, subscription]
  );

  const validity = useMemo(
    () => calculateValidity(subscription.start_date, subscription.end_date),
    [subscription.start_date, subscription.end_date]
  );

  const effectiveStatus = getEffectiveSubscriptionStatus(subscription);
  const statusClass = effectiveStatus.toLowerCase();
  const showRenewPlan = Boolean(onRenew) && isSubscriptionRenewalVisible(subscription);
  const [heroImgError, setHeroImgError] = useState(false);
  const rawHeroLogo = (subscription as { product_image_url?: string }).product_image_url;
  const resolvedHeroLogo = rawHeroLogo ? resolveMediaUrl(rawHeroLogo) : '';

  const handleAddOn = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onAddOn) {
      onAddOn(subscription);
      return;
    }
    if (typeof window !== 'undefined') {
      window.location.hash = '#/catalog';
    }
  };

  const handleCopyLicense = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (subscription.license_number) {
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          await navigator.clipboard.writeText(subscription.license_number);
        }
      } catch (err) {
        console.warn('Clipboard write fallback:', err);
      }
      setCopiedKey(true);
      showToast('License key copied to clipboard', 'info');
      setTimeout(() => setCopiedKey(false), 2000);
    }
  };

  const handleCopySummary = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const summary = `Software: ${subscription.subscription_name}\nLicense Key: ${subscription.license_number || 'N/A'}\nStatus: ${effectiveStatus}\nSeats: ${subscription.quantity || 1}\nValid Until: ${validity.endDateFormatted}`;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(summary);
      }
      showToast('Subscription details copied', 'info');
    } catch (err) {
      console.warn('Clipboard summary fallback:', err);
    }
  };

  const handleRaiseTicket = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (typeof window !== 'undefined') {
      window.location.hash = `#/tickets?reference_type=subscription&reference_id=${subscription.id}`;
      showToast(`Opening support for ${subscription.subscription_name}`, 'info');
    }
  };

  return (
    <div className="customer-sub-detail-card" style={style}>
      {/* 1. Header Hero */}
      <div className="customer-sub-detail-hero">
        <div className="customer-sub-detail-hero-left">
          <div className="customer-sub-detail-hero-icon">
            {resolvedHeroLogo && !heroImgError ? (
              <img
                src={resolvedHeroLogo}
                alt={subscription.subscription_name}
                onError={() => setHeroImgError(true)}
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '10px' }}
              />
            ) : (
              <Subscription3DIcon size={28} />
            )}
          </div>
          <div>
            <h2 className="customer-sub-detail-title">{subscription.subscription_name}</h2>
            <div className="customer-sub-detail-sub">
              <ShieldCheck size={14} color="var(--apple-success)" />
              <span>Official Software License</span>
              {subscription.renewal_price ? (
                <>
                  <span className="customer-sub-dot-separator">•</span>
                  <span className="customer-sub-hero-price">
                    ₹{subscription.renewal_price.toLocaleString('en-IN')}/yr
                  </span>
                </>
              ) : null}
            </div>
          </div>
        </div>

        <span className={`customer-sub-badge ${statusClass}`}>{effectiveStatus}</span>
      </div>

      {/* Owning Organisation Attribution Banner */}
      {owningOrg && (
        <div className="customer-sub-org-badge-row">
          <div className="customer-sub-org-badge">
            <Building2 size={13} color="var(--primary, #008069)" />
            <span className="customer-sub-org-badge-name">
              {owningOrg.trade_name || owningOrg.name || 'Business'}
            </span>
            {owningOrg.is_primary && (
              <span className="customer-sub-org-primary-tag">Primary</span>
            )}
          </div>
        </div>
      )}

      {/* 2. Monospace License Key with Mask/Reveal & Copy */}
      <div className="customer-sub-license-box">
        <div className="customer-sub-license-left">
          <Key size={16} color="var(--apple-text-sub)" />
          <code className="customer-sub-license-code">
            {maskLicenseKey(subscription.license_number, revealKey)}
          </code>
        </div>

        <div className="customer-sub-license-actions">
          <button
            type="button"
            className="customer-sub-btn-ghost"
            onClick={() => setRevealKey((prev) => !prev)}
            aria-label={revealKey ? 'Hide License Key' : 'Reveal License Key'}
          >
            {revealKey ? <EyeOff size={13} /> : <Eye size={13} />}
            <span>{revealKey ? 'Hide' : 'Show'}</span>
          </button>

          <button
            type="button"
            className={`customer-sub-btn-ghost ${copiedKey ? 'copied' : ''}`}
            onClick={handleCopyLicense}
            aria-label="Copy License Key"
          >
            {copiedKey ? <Check size={13} /> : <Copy size={13} />}
            <span>{copiedKey ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* 3. Validity & Progress Bar */}
      <div className="customer-sub-timeline-box">
        <div className="customer-sub-timeline-top">
          <div className="customer-sub-timeline-seats">
            <Users size={15} color="#1E40AF" />
            <span>Licensed Capacity: <strong>{subscription.quantity || 1} User Seats</strong></span>
          </div>

          <span
            className="customer-sub-timeline-days"
            style={{
              color: validity.remainingDays < 15 ? 'var(--apple-danger)' : 'var(--apple-blue)',
            }}
          >
            {validity.remainingDays} Days Left
          </span>
        </div>

        <div className="customer-sub-progress-track">
          <div
            className="customer-sub-progress-bar"
            style={{
              width: `${validity.percentRemaining}%`,
              backgroundColor: validity.remainingDays < 15 ? 'var(--apple-danger)' : 'var(--apple-blue)',
            }}
          />
        </div>

        <div className="customer-sub-timeline-dates">
          <span>Started: {validity.startDateFormatted}</span>
          <span>Expires: {validity.endDateFormatted}</span>
        </div>
      </div>

      {/* 4. Commercial & Stats Summary */}
      <div className="customer-sub-stats-grid">
        <div className="customer-sub-stat-card">
          <span className="customer-sub-stat-label">Active Seats</span>
          <span className="customer-sub-stat-value">{subscription.quantity || 1}</span>
        </div>

        <div className="customer-sub-stat-card">
          <span className="customer-sub-stat-label">Renewal Rate</span>
          <span className="customer-sub-stat-value">
            {subscription.renewal_price
              ? `₹${subscription.renewal_price.toLocaleString('en-IN')}`
              : subscription.unit_price
              ? `₹${subscription.unit_price.toLocaleString('en-IN')}`
              : 'Standard'}
          </span>
        </div>

        <div className="customer-sub-stat-card">
          <span className="customer-sub-stat-label">Billing Cycle</span>
          <span className="customer-sub-stat-value">Annual</span>
        </div>
      </div>

      {/* 4b. Licensed Resources & Add-on Entitlements */}
      {subscription.resources && subscription.resources.length > 0 && (
        <div
          data-testid="customer-sub-resources-list"
          style={{
            marginTop: '12px',
            marginBottom: '14px',
            padding: '12px 14px',
            borderRadius: '12px',
            border: '1px solid var(--color-border, #E2E8F0)',
            backgroundColor: 'var(--color-surface-muted, #F8FAFC)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-primary, #0F172A)' }}>
            Licensed Resources & Add-ons
          </div>
          {subscription.resources.map((res: any) => {
            const label = res.display_name || res.resource_type || res.resource_code || 'Resource';
            const activeQty = Number(res.active_quantity ?? res.included_quantity ?? 0);
            const includedQty = Number(res.included_quantity ?? 0);
            const extraQty = Math.max(0, activeQty - includedQty);
            const renRate = Number(res.addon_renewal_rate ?? 0);
            return (
              <div
                key={res.id || res.resource_type || res.resource_code}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '12px',
                  padding: '6px 8px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--color-surface, #FFFFFF)',
                  border: '1px solid var(--color-border, #E2E8F0)',
                }}
              >
                <div>
                  <span style={{ fontWeight: 600, color: 'var(--color-text-primary, #0F172A)' }}>{label}</span>
                  <span style={{ color: 'var(--color-text-muted, #64748B)', marginLeft: '6px', fontSize: '11px' }}>
                    (Bundled: {includedQty}{extraQty > 0 ? ` • Extra: ${extraQty}` : ''})
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {renRate > 0 && (
                    <span style={{ fontSize: '11px', color: 'var(--color-text-muted, #64748B)' }}>
                      ₹{renRate.toLocaleString('en-IN')}/yr
                    </span>
                  )}
                  <span style={{ fontWeight: 700, color: 'var(--color-primary, #1E40AF)' }}>
                    {activeQty} Active
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5. Self-Service Actions */}
      <div className="customer-sub-action-row">
        <button
          type="button"
          className="customer-sub-btn-secondary"
          onClick={handleRaiseTicket}
        >
          <LifeBuoy size={14} />
          <span>Need Help?</span>
        </button>

        <button
          type="button"
          className="customer-sub-btn-secondary"
          onClick={handleCopySummary}
        >
          <Copy size={14} />
          <span>Copy Summary</span>
        </button>

        <button
          type="button"
          className="customer-sub-btn-secondary"
          onClick={handleAddOn}
        >
          <ShoppingBag size={14} />
          <span>Add-on</span>
        </button>

        {showRenewPlan && onRenew && (
          <button
            type="button"
            className="customer-sub-btn-primary"
            onClick={() => onRenew(subscription)}
          >
            <RefreshCw size={14} />
            <span>Renew Plan</span>
          </button>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Export Default CustomerSubscriptionCard (Backward Compatibility)        */
/* -------------------------------------------------------------------------- */

export const CustomerSubscriptionCard: React.FC<CustomerSubscriptionCardProps> = (props) => {
  return <SubscriptionDetailCanvas {...props} />;
};

export default CustomerSubscriptionCard;
