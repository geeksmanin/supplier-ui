import React, { useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Subscription3DIcon, resolveMediaUrl } from '@geeksman/core-ui';
import { SubscriptionItem } from '../../../hooks/useSubscriptionManagement';
import { getEffectiveSubscriptionStatus } from '../CustomerSubscriptionsAgent.types';

export interface SubscriptionListItemProps {
  subscription: SubscriptionItem;
  isSelected?: boolean;
  onClick?: () => void;
}

export const calculateValidity = (startDate?: string, endDate?: string) => {
  const start = startDate ? new Date(startDate).getTime() : Date.now();
  const end = endDate ? new Date(endDate).getTime() : Date.now();
  const now = Date.now();
  const totalDays = Math.max(1, Math.round((end - start) / (1000 * 3600 * 24)));
  const remainingDays = end <= now ? 0 : Math.ceil((end - now) / (1000 * 3600 * 24));
  const percentRemaining = Math.min(100, Math.max(0, Math.round((remainingDays / totalDays) * 100)));

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    try {
      return new Date(dateStr).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return {
    remainingDays,
    percentRemaining,
    startDateFormatted: formatDate(startDate),
    endDateFormatted: formatDate(endDate),
  };
};

export const maskLicenseKey = (key?: string, reveal?: boolean) => {
  if (!key) return 'UNASSIGNED-KEY';
  if (reveal) return key;
  if (key.length <= 8) return '•••• ' + key.slice(-4);
  return '••••-••••-' + key.slice(-4);
};

export const SubscriptionListItem: React.FC<SubscriptionListItemProps> = ({
  subscription,
  isSelected = false,
  onClick,
}) => {
  const validity = useMemo(
    () => calculateValidity(subscription.start_date, subscription.end_date),
    [subscription.start_date, subscription.end_date]
  );

  const effectiveStatus = getEffectiveSubscriptionStatus(subscription);
  const statusClass = effectiveStatus.toLowerCase();
  const [imgError, setImgError] = useState(false);
  const rawLogo = (subscription as { product_image_url?: string }).product_image_url;
  const resolvedLogo = rawLogo ? resolveMediaUrl(rawLogo) : '';

  return (
    <div
      onClick={onClick}
      className={`customer-sub-item ${isSelected ? 'selected' : ''}`}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      <div className="customer-sub-item-icon-box">
        {resolvedLogo && !imgError ? (
          <img
            src={resolvedLogo}
            alt={subscription.subscription_name}
            onError={() => setImgError(true)}
            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }}
          />
        ) : (
          <Subscription3DIcon size={20} />
        )}
      </div>

      <div className="customer-sub-item-body">
        <div className="customer-sub-item-header">
          <span className="customer-sub-item-name" title={subscription.subscription_name}>
            {subscription.subscription_name}
          </span>
          <span className={`customer-sub-badge ${statusClass}`}>{effectiveStatus}</span>
        </div>

        <div className="customer-sub-item-meta">
          <span className="customer-sub-item-key">
            {maskLicenseKey(subscription.license_number, false)}
          </span>
          <span className="customer-sub-dot-separator">•</span>
          <span style={{ color: validity.remainingDays < 15 ? 'var(--apple-danger)' : 'var(--apple-blue)', fontWeight: 600 }}>
            {validity.remainingDays}d left
          </span>
          <span className="customer-sub-dot-separator">•</span>
          <span className="customer-sub-meta-seats">{subscription.quantity || 1} Seat{(subscription.quantity || 1) > 1 ? 's' : ''}</span>
        </div>
      </div>

      <ChevronRight size={16} color={isSelected ? 'var(--apple-blue)' : '#CBD5E1'} style={{ alignSelf: 'center', flexShrink: 0 }} />
    </div>
  );
};

