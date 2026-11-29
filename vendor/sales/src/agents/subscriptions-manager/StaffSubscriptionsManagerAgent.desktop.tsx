import React from 'react';
import { Search, Plus, ArrowLeft, Loader2 } from 'lucide-react';
import { Subscription3DIcon, Contacts3DIcon } from '@geeksman/core-ui';
import { StaffSubscriptionsManagerAgentViewProps } from './StaffSubscriptionsManagerAgent.types';
import { EphemeralSubscriptionKpiCard } from './components/EphemeralSubscriptionKpiCard';
import { SubscriptionOperationCard } from './components/SubscriptionOperationCard';
import { WhatsAppSubscriptionVoucherCard } from './components/WhatsAppSubscriptionVoucherCard';
import './SubscriptionAgent.css';

export const StaffSubscriptionsManagerAgentDesktop: React.FC<StaffSubscriptionsManagerAgentViewProps> = ({
  subscriptions,
  total,
  loading,
  kpis,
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
              <Subscription3DIcon size={20} />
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

        {/* Pinned Live KPI Card */}
        <EphemeralSubscriptionKpiCard
          kpis={kpis}
          onNewSubscription={() => onSetMode('create')}
        />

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
        <div className="sub-agent-list-scroll">
          {loading && subscriptions.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '160px', gap: '8px' }}>
              <Loader2 className="animate-spin" size={24} color="#007AFF" />
              <span style={{ fontSize: '12px', color: '#64748B' }}>Loading subscriptions...</span>
            </div>
          ) : subscriptions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 16px', color: '#64748B', fontSize: '13px' }}>
              No subscriptions found. Click <strong>+ New</strong> to create one.
            </div>
          ) : (
            subscriptions.map((sub) => {
              const isSelected = selectedSubscription?.id === sub.id && mode !== 'create';
              return (
                <div
                  key={sub.id}
                  className={`sub-agent-item-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => {
                    onSelectSubscription(sub);
                    onSetMode('detail');
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Contacts3DIcon size={14} />
                      <span style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                        {sub.customer_name || sub.organisation_name || 'Customer Organization'}
                      </span>
                    </div>
                    <span
                      className={
                        sub.status === 'ACTIVE'
                          ? 'sub-op-badge-active'
                          : sub.status === 'EXPIRING'
                          ? 'sub-op-badge-expiring'
                          : sub.status === 'EXPIRED'
                          ? 'sub-op-badge-expired'
                          : 'sub-op-badge-cancelled'
                      }
                      style={{ fontSize: '9px', padding: '1px 6px' }}
                    >
                      {sub.status}
                    </span>
                  </div>

                  <div style={{ fontSize: '12px', color: '#334155', fontWeight: 600 }}>
                    {sub.subscription_name}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', color: '#64748B' }}>
                    <span style={{ fontFamily: 'monospace' }}>{sub.license_number}</span>
                    <span style={{ fontWeight: 600, color: '#16A34A' }}>
                      ₹{Number(sub.unit_price || 0).toLocaleString('en-IN')}/yr
                    </span>
                  </div>
                </div>
              );
            })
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
                <Subscription3DIcon size={28} />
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
