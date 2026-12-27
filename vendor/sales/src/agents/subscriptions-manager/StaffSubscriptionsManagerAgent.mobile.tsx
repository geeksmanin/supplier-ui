import React from 'react';
import { Search, Plus, ArrowLeft } from 'lucide-react';
import { StaffSubscriptionsManagerAgentViewProps } from './StaffSubscriptionsManagerAgent.types';
import { SubscriptionOperationCard } from './components/SubscriptionOperationCard';
import { WhatsAppSubscriptionVoucherCard } from './components/WhatsAppSubscriptionVoucherCard';
import { SubscriptionDirectorySkeleton } from './components/SubscriptionDirectorySkeleton';
import { SubscriptionChatRow } from './components/SubscriptionChatRow';
import { SubscriptionsManagerAvatar } from './components/SubscriptionsManagerAvatar';
import './SubscriptionAgent.css';

export const StaffSubscriptionsManagerAgentMobile: React.FC<StaffSubscriptionsManagerAgentViewProps> = ({
  subscriptions,
  total,
  loading,
  loadingMore = false,
  hasMore = false,
  onLoadMore,
  selectedSubscription,
  mode,
  searchQuery,
  statusFilter,
  onBack,
  onSelectSubscription,
  onSetMode,
  onSearchChange,
  onFilterClick,
  createSubscription,
  onSubscriptionCreated,
  onOpenRenewModal,
  onOpenAssignModal,
  onOpenLogsModal,
  onCancelSubscription,
  variantPhotoMap = {},
}) => {
  // 1. Mobile Creation View
  if (mode === 'create') {
    return (
      <div className="sub-agent-container" style={{ flexDirection: 'column' }}>
        <div className="sub-agent-header">
          <div className="sub-agent-header-info">
            <button
              type="button"
              onClick={() => onSetMode(selectedSubscription ? 'detail' : 'directory')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#64748B' }}
              aria-label="Back"
            >
              <ArrowLeft size={20} />
            </button>
            <h2 className="sub-agent-header-title">Create Subscription</h2>
          </div>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '12px', backgroundColor: '#F8FAFC' }}>
          <SubscriptionOperationCard
            onSuccess={onSubscriptionCreated}
            onCancel={() => onSetMode(selectedSubscription ? 'detail' : 'directory')}
            createSubscription={createSubscription}
          />
        </div>
      </div>
    );
  }

  // 2. Mobile Standalone Detail View
  if (mode === 'detail' && selectedSubscription) {
    return (
      <div className="sub-agent-container" style={{ flexDirection: 'column' }}>
        <div className="sub-agent-header">
          <div className="sub-agent-header-info">
            <button
              type="button"
              onClick={() => onSetMode('directory')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#64748B' }}
              aria-label="Back"
            >
              <ArrowLeft size={20} />
            </button>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {selectedSubscription.customer_name || 'Customer Organization'}
              </div>
              <div style={{ fontSize: '11px', color: '#64748B' }}>
                {selectedSubscription.subscription_name}
              </div>
            </div>
          </div>
        </div>

        <div className="sub-agent-stream-warm" style={{ padding: '12px', overflowY: 'auto' }}>
          <WhatsAppSubscriptionVoucherCard
            subscription={selectedSubscription}
            onRenew={onOpenRenewModal}
            onAssign={onOpenAssignModal}
            onViewLogs={onOpenLogsModal}
            onCancel={onCancelSubscription}
          />
        </div>
      </div>
    );
  }

  // 3. Mobile Directory View
  return (
    <div className="sub-agent-container" style={{ flexDirection: 'column' }}>
      {/* Header */}
      <div className="sub-agent-header">
        <div className="sub-agent-header-info">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#64748B' }}
              aria-label="Back"
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <div
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '8px',
              backgroundColor: '#EFF6FF',
              border: '1px solid #DBEAFE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <SubscriptionsManagerAvatar size={26} />
          </div>
          <div>
            <h2 className="sub-agent-header-title">Subscriptions</h2>
            <div className="sub-agent-header-sub">
              {total || subscriptions.length} Total Licenses
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSetMode('create')}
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
          }}
        >
          <Plus size={14} />
          <span>New</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="sub-agent-search-wrap">
        <div className="sub-agent-search-box">
          <Search size={15} color="#94A3B8" />
          <input
            type="text"
            className="sub-agent-search-input"
            placeholder="Search by customer, plan, license..."
            value={searchQuery}
            onChange={onSearchChange}
          />
        </div>
      </div>

      {/* Filter Row */}
      <div className="sub-agent-filter-row">
        {['ALL', 'ACTIVE', 'EXPIRING', 'EXPIRED', 'CANCELLED'].map((st) => (
          <button
            key={st}
            type="button"
            className={`sub-agent-chip ${statusFilter === st ? 'active' : ''}`}
            onClick={() => onFilterClick(st)}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Subscriptions List */}
      <div className="sub-agent-list-scroll" style={{ padding: 0 }}>
        {loading ? (
          <SubscriptionDirectorySkeleton />
        ) : subscriptions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 16px', color: '#64748B', fontSize: '13px' }}>
            No subscriptions found. Tap <strong>+ New</strong> to create one.
          </div>
        ) : (
          <>
            {subscriptions.map((sub) => {
              const normSubName = (sub.subscription_name || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
              const variantPhotoUrl =
                (sub as any).variant_image_url ||
                variantPhotoMap[String(sub.product_variant_id || '')] ||
                variantPhotoMap[String(sub.product_id || '')] ||
                (normSubName ? variantPhotoMap[`name:${normSubName}`] : undefined) ||
                variantPhotoMap[`org:${String(sub.customer_id || '')}`];
              return (
                <SubscriptionChatRow
                  key={sub.id}
                  subscription={sub}
                  variantPhotoUrl={variantPhotoUrl}
                  onClick={() => {
                    onSelectSubscription(sub);
                    onSetMode('detail');
                  }}
                />
              );
            })}

            {subscriptions.length > 0 && (
              <div className="sub-wa-load-more-wrap">
                <span className="sub-wa-count-text">
                  Showing {subscriptions.length} of {total || subscriptions.length} subscriptions
                </span>
                {hasMore && onLoadMore && (
                  <button
                    type="button"
                    className="sub-wa-load-more-btn"
                    onClick={onLoadMore}
                    disabled={loadingMore}
                  >
                    {loadingMore ? 'Loading more...' : `Load More (${Math.max(0, total - subscriptions.length)} remaining)`}
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
