import React, { useMemo } from 'react';
import { Search, Loader2, RefreshCw, Sparkles, X, Building2, Plus } from 'lucide-react';
import { Subscription3DIcon } from '@geeksman/core-ui';
import {
  CustomerSubscriptionsAgentViewProps,
  shouldShowRenewButton,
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
  renewButtonMode,
  onSelectSub,
  onSearchChange,
  onFilterClick,
  onRefresh,
  onRenew,
  onOpenBuyModal,
}) => {
  const activeSubscription = useMemo(() => {
    return subscriptions.find((s) => s.id === selectedSubId) || subscriptions[0] || null;
  }, [subscriptions, selectedSubId]);

  const fallbackCounts = useMemo(() => {
    const total = subscriptions.length;
    const active = subscriptions.filter((s) => s.status === 'ACTIVE').length;
    const expiring = subscriptions.filter((s) => s.status === 'EXPIRING').length;
    const expired = subscriptions.filter((s) => s.status === 'EXPIRED').length;
    return { total, active, expiring, expired };
  }, [subscriptions]);
  const counts = propsCounts || fallbackCounts;

  // Show all linked organisations and their subscriptions
  const groupedSections = useMemo(() => {
    if (!organisations || organisations.length === 0) {
      return [{
        orgId: 'all',
        orgName: 'All Subscriptions',
        subscriptions,
      }];
    }

    const groups: {
      orgId: string;
      orgName: string;
      isPrimary?: boolean;
      subscriptions: typeof subscriptions;
    }[] = [];

    const assignedSubIds = new Set<string>();

    // Show all linked organisations
    organisations.forEach((org: any) => {
      const subs = subscriptions.filter((s) => s.owner_id === org.id);
      subs.forEach((s) => assignedSubIds.add(s.id));

      if (subs.length > 0) {
        // Always include organisations that have matching subscriptions
        groups.push({
          orgId: org.id,
          orgName: org.trade_name || org.name || 'Business',
          isPrimary: org.is_primary,
          subscriptions: subs,
        });
      } else if (statusFilter === 'ALL' && searchQuery.trim()) {
        const matchesOrg = (org.trade_name || org.name || '').toLowerCase().includes(searchQuery.toLowerCase());
        if (matchesOrg) {
          groups.push({
            orgId: org.id,
            orgName: org.trade_name || org.name || 'Business',
            isPrimary: org.is_primary,
            subscriptions: subs,
          });
        }
      } else if (statusFilter === 'ALL' && !searchQuery.trim()) {
        groups.push({
          orgId: org.id,
          orgName: org.trade_name || org.name || 'Business',
          isPrimary: org.is_primary,
          subscriptions: subs,
        });
      }
    });

    // Unassigned subscriptions (or general direct accounts)
    const unassigned = subscriptions.filter((s) => !assignedSubIds.has(s.id));
    if (unassigned.length > 0) {
      groups.push({
        orgId: 'unassigned',
        orgName: 'General / Other Licenses',
        subscriptions: unassigned,
      });
    }

    return groups;
  }, [organisations, subscriptions, searchQuery, statusFilter]);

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
          <button
            type="button"
            onClick={() => handleBuyLicense()}
            className="customer-sub-btn-translucent-primary"
            aria-label="Buy License"
          >
            <Plus size={14} />
            <span>Buy License</span>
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
              <div className="customer-sub-loading-wrap" aria-busy="true" aria-label="Loading subscriptions">
                <Loader2 className="animate-spin" size={24} color="#008069" />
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
                  {(groupedSections.length > 1 || group.isPrimary) && (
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
                      <button
                        type="button"
                        className="customer-sub-btn-buy"
                        onClick={() => handleBuyLicense(group.orgId !== 'unassigned' ? group.orgId : undefined)}
                      >
                        <Plus size={12} />
                        <span>Buy License</span>
                      </button>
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
              <SubscriptionDetailCanvas
                subscription={activeSubscription}
                organisations={organisations}
                onRenew={shouldShowRenewButton(activeSubscription, renewButtonMode) ? onRenew : undefined}
              />
            ) : (
              <div className="customer-sub-empty-box">
                <div className="customer-sub-empty-icon">
                  <Sparkles size={28} color="#008069" />
                </div>
                <h3 className="customer-sub-empty-title">No Subscription Selected</h3>
                <p className="customer-sub-empty-sub">
                  Select a subscription plan from the left panel to review license validity, active seats, and renewal options.
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
