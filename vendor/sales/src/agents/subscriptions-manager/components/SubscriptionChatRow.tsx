import React, { useState, useEffect } from 'react';
import { Subscription3DIcon } from '@geeksman/core-ui';
import { SubscriptionItem } from '../../../hooks/useSubscriptionManagement';

export interface SubscriptionChatRowProps {
  subscription: SubscriptionItem;
  isSelected?: boolean;
  variantPhotoUrl?: string;
  onClick: () => void;
}

/**
 * WhatsApp-style chat list row for Subscriptions Manager, displaying the
 * subscription variant photo in a circular DP with customer, plan, license,
 * status badge, and annual price.
 */
export const SubscriptionChatRow: React.FC<SubscriptionChatRowProps> = ({
  subscription,
  isSelected = false,
  variantPhotoUrl,
  onClick,
}) => {
  const [imgError, setImgError] = useState(false);
  useEffect(() => {
    setImgError(false);
  }, [variantPhotoUrl]);
  const showPhoto = Boolean(variantPhotoUrl) && !imgError;

  const badgeClass =
    subscription.status === 'ACTIVE'
      ? 'sub-op-badge-active'
      : subscription.status === 'EXPIRING'
      ? 'sub-op-badge-expiring'
      : subscription.status === 'EXPIRED'
      ? 'sub-op-badge-expired'
      : 'sub-op-badge-cancelled';

  return (
    <div
      className={`sub-wa-row ${isSelected ? 'selected' : ''}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
    >
      {/* Circular Variant DP */}
      <div className="sub-wa-dp" data-testid="subscription-variant-dp">
        {showPhoto ? (
          <img
            src={variantPhotoUrl}
            alt={subscription.subscription_name || 'Variant'}
            className="sub-wa-dp-img"
            onError={() => setImgError(true)}
          />
        ) : (
          <Subscription3DIcon size={24} />
        )}
      </div>

      {/* Chat Content */}
      <div className="sub-wa-content">
        <div className="sub-wa-top-row">
          <span className="sub-wa-name">
            {subscription.customer_name || subscription.organisation_name || 'Customer Organization'}
          </span>
          <span className={badgeClass} style={{ fontSize: '9px', padding: '1px 6px', flexShrink: 0 }}>
            {subscription.status}
          </span>
        </div>

        <div className="sub-wa-bottom-row">
          <span className="sub-wa-preview">
            {subscription.subscription_name} · {subscription.license_number}
          </span>
          <span className="sub-wa-price">
            ₹{Number(subscription.unit_price || 0).toLocaleString('en-IN')}/yr
          </span>
        </div>
      </div>
    </div>
  );
};
