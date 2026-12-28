import React, { useState, useMemo } from 'react';
import { Search, ArrowLeft, Loader2, RefreshCw, X, Building2, Plus } from 'lucide-react';
import { Subscription3DIcon } from '@geeksman/core-ui';
import {
  CustomerSubscriptionsAgentViewProps,
  shouldShowRenewButton,
} from './CustomerSubscriptionsAgent.types';
import { SubscriptionListItem, SubscriptionDetailCanvas } from './components/CustomerSubscriptionCard';
import './CustomerSubscriptionsWorkspace.css';

export const CustomerSubscriptionsAgentMobile: React.FC<CustomerSubscriptionsAgentViewProps> = ({
  subscriptions,
  counts: propsCounts,
  loading,
  searchQuery,
  statusFilter,
  selectedSubId,
  organisations,
  renewButtonMode,
  onSelectSub,
  onBack,
  onSearchChange,
  onFilterClick,
  onRefresh,
  onRenew,
  onOpenBuyModal,
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'detail'>('list');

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

  const handleSelectCard = (id: string) => {
    onSelectSub(id);
    setViewMode('detail');
  };

  const handleBack = () => {
    if (viewMode === 'detail') {
      setViewMode('list');
    } else if (onBack) {
      onBack();
    }
  };

  const handleBuyLicense = (orgId?: string) => {
    if (onOpenBuyModal) {
      onOpenBuyModal(orgId);
    } else if (typeof window !== 'undefined') {
      window.location.hash = '#/catalog';
    }
  };

  return (
    <div className="customer-sub-workspace">
      {/* 1. Mobile Green Header */}
      <header className="customer-sub-mobile-topbar">
        {viewMode === 'detail' ? (
          <button
            type="button"
            className="customer-sub-mobile-back-btn"
            onClick={handleBack}
            aria-label="Back to Subscriptions"
          >
            <ArrowLeft size={18} />
            <span>Subscriptions</span>
          </button>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="customer-sub-btn-translucent-icon"
                aria-label="Back"
              >
                <ArrowLeft size={18} />
              </button>
            )}
            <div className="customer-sub-header-icon" style={{ width: '32px', height: '32px' }}>
              <Subscription3DIcon size={18} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <h2 className="customer-sub-header-title" style={{ fontSize: '15px' }}>
                  My Subscriptions
                </h2>
                {subscriptions.length > 0 && (
                  <span className="customer-sub-header-badge-translucent" style={{ fontSize: '10px' }}>
                    {subscriptions.length}
                  </span>
                )}
              </div>
              <div className="customer-sub-header-sub" style={{ fontSize: '11px' }}>
                {subscriptions.length} Registered Licenses
              </div>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            onClick={onRefresh}
            className="customer-sub-btn-translucent-icon"
            disabled={loading}
            aria-label="Refresh Subscriptions"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            type="button"
            onClick={() => handleBuyLicense()}
            className="customer-sub-btn-translucent-icon"
            aria-label="Buy License"
          >
            <Plus size={15} />
          </button>
        </div>
      </header>

      {/* 2. Body based on ViewMode */}
      {viewMode === 'list' ? (
        <>
          {/* Search Bar & Status Chips */}
          <div className="customer-sub-search-box">
            <div className="customer-sub-search-input-wrap">
              <Search size={15} color="#94A3B8" />
              <input
                type="text"
                placeholder="Search plan or license key..."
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

          {/* List Feed Grouped by Organisation */}
          <div className="customer-sub-mobile-stream">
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

                  {group.subscriptions.length > 0 ? (
                    group.subscriptions.map((sub) => (
                      <SubscriptionListItem
                        key={sub.id}
                        subscription={sub}
                        isSelected={sub.id === (activeSubscription?.id || selectedSubId)}
                        onClick={() => handleSelectCard(sub.id)}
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
        </>
      ) : (
        /* Full Detail View on Mobile */
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '16px 14px', flex: 1 }}>
            {activeSubscription ? (
              <SubscriptionDetailCanvas
                subscription={activeSubscription}
                organisations={organisations}
                onRenew={shouldShowRenewButton(activeSubscription, renewButtonMode) ? onRenew : undefined}
              />
            ) : (
              <div className="customer-sub-empty-text">
                Subscription details not found.
              </div>
            )}
          </div>

          {onRenew && activeSubscription && shouldShowRenewButton(activeSubscription, renewButtonMode) && (
            <div className="customer-sub-mobile-footer-renew">
              <button
                type="button"
                className="customer-sub-btn-primary"
                onClick={() => onRenew(activeSubscription)}
              >
                <RefreshCw size={14} />
                <span>Renew Subscription Plan</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
