import React from 'react';
import { Search, Plus, ArrowLeft } from 'lucide-react';
import { StaffSubscriptionsManagerAgentViewProps } from './StaffSubscriptionsManagerAgent.types';
import { SubscriptionOperationCard } from './components/SubscriptionOperationCard';
import { WhatsAppSubscriptionVoucherCard } from './components/WhatsAppSubscriptionVoucherCard';
import { SubscriptionDirectorySkeleton } from './components/SubscriptionDirectorySkeleton';
import { SubscriptionChatRow } from './components/SubscriptionChatRow';
import { SubscriptionsManagerAvatar } from './components/SubscriptionsManagerAvatar';
import './SubscriptionAgent.css';

export const StaffSubscriptionsManagerAgentDesktop: React.FC<StaffSubscriptionsManagerAgentViewProps> = ({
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
  return (
    <div className="sub-agent-container">
      {/* Left Master Column: Directory & Filter */}
      <div className="sub-agent-master-col">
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
                <ArrowLeft size={18} />
              </button>
            )}
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                backgroundColor: '#EFF6FF',
                border: '1px solid #DBEAFE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <SubscriptionsManagerAvatar size={28} />
            </div>
            <div>
              <h2 className="sub-agent-header-title">Subscriptions Manager</h2>
              <div className="sub-agent-header-sub">
                {total || subscriptions.length} Total Subscriptions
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
              padding: '6px 10px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              boxShadow: '0 1px 3px rgba(0, 122, 255, 0.25)',
            }}
          >
            <Plus size={14} />
            <span>New</span>
          </button>
        </div>

        {/* Search */}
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

        {/* Filter Chips */}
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

        {/* Directory List Scroll */}
        <div className="sub-agent-list-scroll" style={{ padding: 0 }}>
          {loading ? (
            <SubscriptionDirectorySkeleton />
          ) : subscriptions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 16px', color: '#64748B', fontSize: '13px' }}>
              No subscriptions found. Click <strong>+ New</strong> to create one.
            </div>
          ) : (
            <>
              {subscriptions.map((sub) => {
                const isSelected = selectedSubscription?.id === sub.id && mode !== 'create';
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
                    isSelected={isSelected}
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

      {/* Right Column: Master-Detail Operational Stream */}
      <div className="sub-agent-stream-warm">
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
          {mode === 'create' ? (
            <SubscriptionOperationCard
              onSuccess={onSubscriptionCreated}
              onCancel={() => onSetMode(selectedSubscription ? 'detail' : 'directory')}
              createSubscription={createSubscription}
            />
          ) : selectedSubscription ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <WhatsAppSubscriptionVoucherCard
                subscription={selectedSubscription}
                onRenew={onOpenRenewModal}
                onAssign={onOpenAssignModal}
                onViewLogs={onOpenLogsModal}
                onCancel={onCancelSubscription}
              />
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748B', gap: '12px' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  backgroundColor: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                }}
              >
                <SubscriptionsManagerAvatar size={38} />
              </div>
              <div style={{ fontSize: '14px', fontWeight: 600 }}>Select a subscription from the left directory</div>
              <button
                type="button"
                onClick={() => onSetMode('create')}
                style={{
                  backgroundColor: '#007AFF',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: '0 2px 6px rgba(0, 122, 255, 0.25)',
                }}
              >
                + Create New Subscription
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
