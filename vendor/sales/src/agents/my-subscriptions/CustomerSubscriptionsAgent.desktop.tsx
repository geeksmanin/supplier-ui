import React, { useMemo } from 'react';
import { Search, RefreshCw, Sparkles, X, Building2, Plus } from 'lucide-react';
import { Subscription3DIcon } from '@geeksman/core-ui';
import {
  CustomerSubscriptionsAgentViewProps,
  buildGroupedSubscriptionSections,
  getEffectiveSubscriptionStatus,
  isSubscriptionRenewalVisible,
} from './CustomerSubscriptionsAgent.types';
import { SubscriptionListItem, SubscriptionDetailCanvas } from './components/CustomerSubscriptionCard';
import './CustomerSubscriptionsWorkspace.css';

export const CustomerSubscriptionsAgentDesktop: React.FC<CustomerSubscriptionsAgentViewProps> = ({
  subscriptions,
  counts: propsCounts,
  loading,
  searchQuery,
  statusFilter,
  selectedSubId,
  organisations,
  onSelectSub,
  onSearchChange,
  onFilterClick,
  onRefresh,
  onRenew,
  onOpenBuyModal,
  showBuyLicense = true,
  showRenewPlan = true,
  renewButtonMode = 'expiring_or_expired',
  renewCardNode,
}) => {
  const activeSubscription = useMemo(() => {
    return subscriptions.find((s) => s.id === selectedSubId) || subscriptions[0] || null;
  }, [subscriptions, selectedSubId]);

  const fallbackCounts = useMemo(() => {
    const total = subscriptions.length;
    const active = subscriptions.filter((s) => getEffectiveSubscriptionStatus(s) === 'ACTIVE').length;
    const expiring = subscriptions.filter((s) => getEffectiveSubscriptionStatus(s) === 'EXPIRING').length;
    const expired = subscriptions.filter((s) => getEffectiveSubscriptionStatus(s) === 'EXPIRED').length;
    return { total, active, expiring, expired };
  }, [subscriptions]);
  const counts = propsCounts || fallbackCounts;

  // Show all linked organisations and their subscriptions in deterministic sorted order
  const groupedSections = useMemo(
    () =>
      buildGroupedSubscriptionSections({
        organisations,
        subscriptions,
        searchQuery,
        statusFilter,
      }),
    [organisations, subscriptions, searchQuery, statusFilter]
  );

  const handleBuyLicense = (orgId?: string) => {
    if (onOpenBuyModal) {
      onOpenBuyModal(orgId);
    } else if (typeof window !== 'undefined') {
      window.location.hash = '#/catalog';
    }
  };

  return (
    <div className="customer-sub-workspace">
      {/* 1. Full-Width Top Green Header */}
      <header className="customer-sub-header">
        <div className="customer-sub-header-left">
          <div className="customer-sub-header-icon">
            <Subscription3DIcon size={22} />
          </div>

          <div>
            <div className="customer-sub-header-title-wrap">
              <h1 className="customer-sub-header-title">My Subscriptions</h1>
              {subscriptions.length > 0 && (
                <span className="customer-sub-header-badge-translucent">
                  {subscriptions.length}
                </span>
              )}
            </div>
            <div className="customer-sub-header-sub">
              Manage your company software licenses, renewals & active seats
            </div>
          </div>
        </div>

        <div className="customer-sub-header-actions">
          <button
            type="button"
            onClick={onRefresh}
            className="customer-sub-btn-translucent"
            disabled={loading}
            aria-label="Refresh Subscriptions"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </header>

      {/* 2. Split Workspace Body */}
      <div className="customer-sub-split-body">
        {/* Left Column: Subscriptions Selector List Grouped by Organisation */}
        <aside className="customer-sub-left-pane">
          {/* Search & Status Filters */}
          <div className="customer-sub-search-box">
            {/* Search Input */}
            <div className="customer-sub-search-input-wrap">
              <Search size={15} color="#94A3B8" />
              <input
                type="text"
                placeholder="Search plan name or license key..."
                value={searchQuery}
                onChange={onSearchChange}
                className="customer-sub-search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange({ target: { value: '' } } as any)}
                  className="customer-sub-search-clear"
                  aria-label="Clear Search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Status Filter Tabs */}
            <div className="customer-sub-filter-tabs">
              {[
                { id: 'ALL', label: 'All', count: counts.total },
                { id: 'ACTIVE', label: 'Active', count: counts.active },
                { id: 'EXPIRING', label: 'Expiring', count: counts.expiring },
                { id: 'EXPIRED', label: 'Expired', count: counts.expired },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onFilterClick(tab.id)}
                  className={`customer-sub-filter-tab ${statusFilter === tab.id ? 'active' : ''}`}
                >
                  <span>{tab.label}</span>
                  <span className="customer-sub-filter-count">{tab.count}</span>
                </button>
              ))}
            </div>
          </div>

          {/* List Stream with Organisation Sections */}
          <div className="customer-sub-list">
            {loading && subscriptions.length === 0 ? (
              <div className="customer-sub-loading-wrap" aria-busy="true" aria-label="Subscriptions skeleton">
                {[1, 2, 3].map((row) => (
                  <div
                    key={row}
                    className="customer-sub-item animate-pulse"
                    style={{ height: '64px', backgroundColor: 'var(--color-surface-muted, #f1f5f9)', borderRadius: '10px', marginBottom: '8px' }}
                  />
                ))}
              </div>
            ) : subscriptions.length === 0 ? (
              <div className="customer-sub-empty-text">
                {searchQuery
                  ? 'No matching subscriptions found.'
                  : statusFilter !== 'ALL'
                    ? `No ${statusFilter.toLowerCase()} subscriptions found.`
                    : 'No subscriptions in this view.'}
              </div>
            ) : (
              groupedSections.map((group) => (
                <div key={group.orgId} className="customer-sub-org-group">
                  {/* Organisation Section Header */}
                  {(organisations.length > 1 || groupedSections.length > 1 || group.isPrimary) && (
                    <div className="customer-sub-org-section-header">
                      <div className="customer-sub-org-section-left">
                        <Building2 size={13} color="var(--primary, #008069)" />
                        <span className="customer-sub-org-section-title">{group.orgName}</span>
                        {group.isPrimary && (
                          <span className="customer-sub-badge active">
                            Primary
                          </span>
                        )}
                      </div>
                      <span className="customer-sub-org-section-count">
                        {group.subscriptions.length > 0
                          ? `${group.subscriptions.length} ${group.subscriptions.length === 1 ? 'Plan' : 'Plans'}`
                          : '0 Plans'}
                      </span>
                    </div>
                  )}

                  {/* Subscriptions belonging to this Organisation */}
                  {group.subscriptions.length > 0 ? (
                    group.subscriptions.map((sub) => (
                      <SubscriptionListItem
                        key={sub.id}
                        subscription={sub}
                        isSelected={sub.id === (activeSubscription?.id || selectedSubId)}
                        onClick={() => onSelectSub(sub.id)}
                      />
                    ))
                  ) : (
                    <div className="customer-sub-org-empty-row">
                      <span>No active plans</span>
                      {showBuyLicense && (
                        <button
                          type="button"
                          className="customer-sub-btn-buy"
                          onClick={() => handleBuyLicense(group.orgId !== 'unassigned' ? group.orgId : undefined)}
                        >
                          <Plus size={12} />
                          <span>Buy License</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Right Column: Master Detail View Canvas */}
        <main className="customer-sub-right-canvas">
          <div className="customer-sub-canvas-inner">
            {activeSubscription ? (
              <>
                <SubscriptionDetailCanvas
                  subscription={activeSubscription}
                  organisations={organisations}
                  onRenew={
                    showRenewPlan &&
                    onRenew &&
                    isSubscriptionRenewalVisible(activeSubscription, renewButtonMode)
                      ? onRenew
                      : undefined
                  }
                />
                {renewCardNode}
              </>
            ) : (
              <div className="customer-sub-empty-box">
                <div className="customer-sub-empty-icon">
                  <Sparkles size={28} color="#008069" />
                </div>
                <h3 className="customer-sub-empty-title">No Subscription Selected</h3>
                <p className="customer-sub-empty-sub">
                  {showRenewPlan
                    ? 'Select a subscription plan from the left panel to review license validity, active seats, and renewal options.'
                    : 'Select a subscription plan from the left panel to review license validity and active seats.'}
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
