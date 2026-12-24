import React from 'react';
import { Search, Plus, ChevronRight, ArrowLeft, Loader2, Users, Building, ShieldCheck, MapPin } from 'lucide-react';
import { StaffProfileAgentViewProps } from './StaffProfileAgent.types';
import { BusinessProfileStream } from './BusinessProfileStream';
import { BusinessOnboardingChatStream } from './BusinessOnboardingChatStream';
import { QuickGstOnboardingCard } from '../../cards/QuickGstOnboardingCard';
import '../../cards/ProfileAgentCards.css';

export const StaffProfileAgentMobile: React.FC<StaffProfileAgentViewProps> = ({
  organisations,
  total,
  loading,
  loadingMore,
  hasMore,
  selectedBusiness,
  mode,
  searchQuery,
  statusFilter,
  activeChip = 'ALL',
  groups = [],
  profileApi,
  onBack,
  onSelectBusiness,
  onSetMode,
  onSearchChange,
  onFilterClick,
  onChipClick,
  onLoadMore,
  onBusinessUpdated,
  onOnboardSuccess,
}) => {
  const handleChip = onChipClick || onFilterClick;
  const currentChip = activeChip || statusFilter || 'ALL';

  // 1. Mobile Standalone Profile Stream
  if (mode === 'profile' && selectedBusiness) {
    return (
      <BusinessProfileStream
        business={selectedBusiness}
        isPrimary={selectedBusiness.is_primary}
        onBack={() => onSetMode('directory')}
        onBusinessUpdated={onBusinessUpdated}
        onEdit={() => onSetMode('edit')}
        scope="staff"
      />
    );
  }

  // 2. Mobile Standalone Edit Stream
  if (mode === 'edit' && selectedBusiness) {
    return (
      <BusinessOnboardingChatStream
        profileApi={profileApi}
        initialData={selectedBusiness}
        isEdit={true}
        onSuccess={(updatedId) => {
          onBusinessUpdated(updatedId || selectedBusiness.id);
          onSetMode('profile');
        }}
        onBack={() => onSetMode('profile')}
        isMobile={true}
      />
    );
  }

  // 3. Mobile Standalone Onboard Stream
  if (mode === 'onboard') {
    return (
      <BusinessOnboardingChatStream
        profileApi={profileApi}
        onSuccess={onOnboardSuccess}
        onBack={() => onSetMode('directory')}
        isMobile={true}
      />
    );
  }

  // 3. Mobile Directory List View
  return (
    <div className="profile-list-container">
      {/* Sleek Compact Workspace Header Bar (Back, Title, Count) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 12px',
          borderBottom: '1px solid var(--color-border, #E2E8F0)',
          backgroundColor: '#FFFFFF',
          minHeight: '46px',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {onBack && (
            <button
              type="button"
              className="profile-stream-header-back"
              onClick={onBack}
              aria-label="Back"
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <span style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
            Business Profile Manager
          </span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              fontSize: '0.6rem',
              fontWeight: 700,
              color: '#1D4ED8',
              backgroundColor: '#DBEAFE',
              padding: '1px 5px',
              borderRadius: '4px',
              letterSpacing: '0.03em',
              textTransform: 'uppercase',
            }}
          >
            AI
          </span>
        </div>
        <span
          style={{
            fontSize: '11px',
            fontWeight: 600,
            color: '#64748B',
            backgroundColor: '#F1F5F9',
            padding: '2px 8px',
            borderRadius: '12px',
            whiteSpace: 'nowrap',
          }}
        >
          {total || organisations.length}
        </span>
      </div>

      {/* Search Input */}
      <div className="profile-search-wrap">
        <div className="profile-search-input-wrap">
          <Search size={16} className="profile-search-icon" />
          <input
            type="text"
            className="profile-search-input"
            placeholder="Search by Company, Phone, GSTIN, PAN..."
            value={searchQuery}
            onChange={onSearchChange}
          />
        </div>
      </div>

      {/* WhatsApp-style Filter Chips Row (All, Customers, Suppliers, Active, Inactive, Groups) */}
      <div className="profile-filter-row">
        <button
          type="button"
          className={`profile-filter-chip ${currentChip === 'ALL' ? 'active' : ''}`}
          onClick={() => handleChip('ALL')}
        >
          All
        </button>
        <button
          type="button"
          className={`profile-filter-chip ${currentChip === 'CUSTOMERS' ? 'active' : ''}`}
          onClick={() => handleChip('CUSTOMERS')}
        >
          Customers
        </button>
        <button
          type="button"
          className={`profile-filter-chip ${currentChip === 'SUPPLIERS' ? 'active' : ''}`}
          onClick={() => handleChip('SUPPLIERS')}
        >
          Suppliers
        </button>
        <button
          type="button"
          className={`profile-filter-chip ${currentChip === 'ACTIVE' ? 'active' : ''}`}
          onClick={() => handleChip('ACTIVE')}
        >
          Active
        </button>
        <button
          type="button"
          className={`profile-filter-chip ${currentChip === 'INACTIVE' ? 'active' : ''}`}
          onClick={() => handleChip('INACTIVE')}
        >
          Inactive
        </button>
        {groups.map((g) => {
          const chipKey = `group-${g.id}`;
          return (
            <button
              key={g.id}
              type="button"
              className={`profile-filter-chip ${currentChip === chipKey ? 'active' : ''}`}
              onClick={() => handleChip(chipKey)}
              title={g.name}
            >
              {g.name}
            </button>
          );
        })}
      </div>

      {/* Pinned Onboard New Business Action (Never scrolls away) */}
      <div className="profile-pinned-onboard">
        <button
          type="button"
          className="profile-pinned-onboard-btn"
          onClick={() => onSetMode('onboard')}
        >
          <div className="profile-pinned-avatar-wrap">
            <Plus size={16} />
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="profile-pinned-title">
              Onboard New Business
            </div>
            <div className="profile-pinned-subtitle">
              Instant KYC & statutory setup
            </div>
          </div>

          <ChevronRight size={14} color="#94A3B8" />
        </button>
      </div>

      {/* Directory Scroll Feed */}
      <div className="profile-list-scroll">
        {/* Initial Loading Skeleton */}
        {loading && organisations.length === 0 ? (
          <div className="profile-skeleton-list">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="profile-skeleton-item">
                <div className="profile-skeleton-avatar" />
                <div className="profile-skeleton-lines">
                  <div className="profile-skeleton-line-title" />
                  <div className="profile-skeleton-line-sub" />
                </div>
              </div>
            ))}
          </div>
        ) : organisations.length === 0 ? (
          <div style={{ padding: '36px 20px', textAlign: 'center', color: 'var(--color-text-secondary, #6B7280)' }}>
            <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-primary, #374151)', marginBottom: '4px' }}>
              No organizations found
            </div>
            <div style={{ fontSize: '12px' }}>
              Try searching with a different name, GSTIN, or phone number.
            </div>
          </div>
        ) : (
          organisations.map((org, idx) => {
            const initials = org.name ? org.name.substring(0, 2).toUpperCase() : 'BI';
            const logoSrc = (org as any).logo_url || org.logo;

            return (
              <div
                key={org.id || idx}
                className="profile-list-item"
                onClick={() => {
                  onSelectBusiness(org);
                  onSetMode('profile');
                }}
                role="button"
                tabIndex={0}
              >
                <div
                  className="profile-avatar-circle"
                  style={{
                    backgroundColor: '#F3F4F6',
                    color: '#374151',
                    fontWeight: 700,
                    overflow: 'hidden',
                  }}
                >
                  {logoSrc ? (
                    <img
                      src={logoSrc}
                      alt={org.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => {
                        (e.currentTarget as HTMLElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    initials
                  )}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: 0, marginBottom: '2px' }}>
                    <span
                      style={{
                        fontSize: '13px',
                        fontWeight: 600,
                        color: '#111827',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        lineHeight: '1.25',
                      }}
                    >
                      {org.trade_name || org.name}
                    </span>
                    {org.gstin && <ShieldCheck size={12} color="#008069" style={{ flexShrink: 0 }} />}
                  </div>

                  {/* Short Address with MapPin */}
                  {org.short_address && (
                    <div className="profile-short-address">
                      <MapPin size={11} />
                      <span>{org.short_address}</span>
                      {org.assigned_branch_code && (
                        <span style={{ fontSize: '10.5px', color: '#6366F1', marginLeft: '4px' }}>
                          [{org.assigned_branch_code}]
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <ChevronRight size={14} color="#94A3B8" />
              </div>
            );
          })
        )}

        {hasMore && (
          <div style={{ padding: '16px', textAlign: 'center' }}>
            <button
              type="button"
              onClick={onLoadMore}
              disabled={loading || !!loadingMore}
              className="profile-card-btn-action"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 16px',
                borderRadius: '10px',
                border: '1px solid #D1D5DB',
                backgroundColor: '#ffffff',
                color: '#374151',
                fontSize: '13px',
                fontWeight: 600,
                cursor: loading || !!loadingMore ? 'not-allowed' : 'pointer',
              }}
            >
              {loadingMore && <Loader2 className="animate-spin" size={14} />}
              {loadingMore ? 'Loading more...' : 'Load more organizations'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

