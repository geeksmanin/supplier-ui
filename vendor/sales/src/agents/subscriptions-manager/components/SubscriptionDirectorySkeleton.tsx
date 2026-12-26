import React from 'react';

/**
 * Shimmer skeleton loading cards for the Subscriptions Manager directory list.
 */
export const SubscriptionDirectorySkeleton: React.FC = () => {
  return (
    <div className="sub-skeleton-list" data-testid="sub-directory-loading" aria-busy="true">
      {[1, 2, 3, 4].map((idx) => (
        <div key={idx} className="sub-skeleton-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="sub-skeleton-bar" style={{ width: '58%', height: '14px' }} />
            <div className="sub-skeleton-bar" style={{ width: '54px', height: '16px' }} />
          </div>
          <div className="sub-skeleton-bar" style={{ width: '74%', height: '12px' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="sub-skeleton-bar" style={{ width: '36%', height: '11px' }} />
            <div className="sub-skeleton-bar" style={{ width: '24%', height: '11px' }} />
          </div>
        </div>
      ))}
    </div>
  );
};
