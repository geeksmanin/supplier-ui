import React from 'react';
import {
  Search,
  Plus,
  Building2,
  CheckCircle,
  RefreshCw,
  Sparkles,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react';
import { resolveMediaUrl, VerifiedBlueTick } from '@geeksman/core-ui';
import { BusinessWorkspaceViewProps } from './useBusinessWorkspace';
import { QuickGstOnboardingCard } from '../cards/QuickGstOnboardingCard';
import { BusinessProfileStream } from '../agents/staff/BusinessProfileStream';
import { BusinessOnboardingChatStream } from '../agents/staff/BusinessOnboardingChatStream';
import './BusinessWorkspace.css';
import '../cards/ProfileAgentCards.css';

export const BusinessWorkspaceMobile: React.FC<BusinessWorkspaceViewProps & { onBack?: () => void }> = ({
  organisations,
  filteredOrganisations,
  activeBusiness,
  loading,
  searchQuery,
  setSearchQuery,
  viewMode,
  setViewMode,
  profileApi,
  canManageActiveBusiness,
  handleSelectOrg,
  handleFormSuccess,
  handleRefresh,
  handleSetPrimary,
  onBack,
}) => {
  if (viewMode === 'create') {
    return (
      <BusinessOnboardingChatStream
        profileApi={profileApi}
        onSuccess={handleFormSuccess}
        onBack={() => setViewMode('directory')}
        isMobile={true}
      />
    );
  }

  if (viewMode === 'update' && activeBusiness) {
    return (
      <BusinessOnboardingChatStream
        profileApi={profileApi}
        initialData={activeBusiness}
        isEdit={true}
        onSuccess={handleFormSuccess}
        onBack={() => setViewMode('view')}
        isMobile={true}
      />
    );
  }

  if (viewMode === 'view' && activeBusiness) {
    return (
      <div className="business-workspace-container" style={{ overflowY: 'hidden' }}>
        <BusinessProfileStream
          key={activeBusiness.id}
          business={activeBusiness}
          isPrimary={activeBusiness.is_primary}
          canManage={canManageActiveBusiness}
          onBack={() => setViewMode('directory')}
          onBusinessUpdated={handleRefresh}
          onEdit={() => setViewMode('update')}
          onSetPrimary={handleSetPrimary}
        />
      </div>
    );
  }

  return (
    <div className="business-workspace-container">
      <header className="business-full-header" style={{ padding: '0 12px' }}>
        <div className="business-full-header-left">
          <button
            type="button"
            onClick={() => (onBack ? onBack() : (window.location.hash = '#/home'))}
            aria-label="Back"
            style={{
              background: 'none',
              border: 'none',
              color: '#ffffff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              padding: '4px',
              marginLeft: '-4px',
              borderRadius: '50%',
            }}
          >
            <ArrowLeft size={20} />
          </button>
          <Building2 size={20} color="var(--header-icon, #ffffff)" />
          <div>
            <div className="business-full-header-title">
              <span>My Businesses</span>
              <VerifiedBlueTick size={14} />
              {organisations.length > 0 && (
                <span className="business-pill-badge business-badge-translucent">
                  {organisations.length}
                </span>
              )}
            </div>
            <div className="business-full-header-sub">
              Manage companies, GSTIN & billing entities
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          className="business-btn-update business-btn-translucent"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </button>
      </header>

      <div className="business-left-search-wrap">
        <Search size={15} color="var(--text-secondary)" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search companies..."
          className="business-search-input"
        />
      </div>

      <div className="profile-pinned-onboard" style={{ margin: '0 12px 8px 12px', padding: 0, border: 'none' }}>
        <button
          id="pinned-onboard-business-btn-mobile"
          type="button"
          className="profile-pinned-onboard-btn"
          onClick={() => setViewMode('create')}
        >
          <div className="profile-pinned-avatar-wrap">
            <Plus size={16} />
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="profile-pinned-title">Onboard New Business</div>
            <div className="profile-pinned-subtitle">Instant KYC & statutory setup</div>
          </div>

          <ChevronRight size={14} color="var(--primary)" />
        </button>
      </div>

      <div className="business-directory-list" style={{ flex: 1 }}>
        {loading && organisations.length === 0 && !searchQuery ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '12px' }}>
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="business-card-item animate-pulse"
                style={{ height: 64, backgroundColor: 'var(--bg-subtle)', borderRadius: 10 }}
              />
            ))}
          </div>
        ) : filteredOrganisations.length === 0 ? (
          <div className="business-empty-sub" style={{ textAlign: 'center', padding: '32px 16px' }}>
            <Sparkles size={28} color="var(--primary)" style={{ margin: '0 auto 8px' }} />
            <div style={{ fontSize: 14, fontWeight: 600 }}>
              {searchQuery ? 'No organisations found' : 'No companies onboarded yet'}
            </div>
            <div style={{ fontSize: 12, marginTop: 4, marginBottom: 12 }}>
              {searchQuery
                ? 'Try searching with a different name or GSTIN.'
                : 'Tap below to register your company profile.'}
            </div>
          </div>
        ) : (
          filteredOrganisations.map((org) => (
            <div
              key={org.id}
              role="button"
              tabIndex={0}
              aria-label={`Select organisation ${org.trade_name || org.name}`}
              onClick={() => handleSelectOrg(org.id, true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelectOrg(org.id, true);
                }
              }}
              className="business-card-item"
            >
              <div className={`business-avatar-badge ${org.is_primary ? 'primary' : ''}`}>
                {org.logo_url || org.logo ? (
                  <img
                    src={resolveMediaUrl(org.logo_url || org.logo)}
                    alt={org.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }}
                  />
                ) : org.name ? (
                  org.name.charAt(0).toUpperCase()
                ) : (
                  'B'
                )}
              </div>

              <div className="business-item-info">
                <div className="business-item-name">
                  <span>{org.trade_name || org.name}</span>
                  {org.is_primary && <CheckCircle size={14} color="var(--success)" />}
                </div>

                {org.short_address && (
                  <div className="business-item-sub">{org.short_address}</div>
                )}

                {org.is_primary && (
                  <div className="business-item-badges">
                    <span className="business-pill-badge primary">Primary</span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <footer className="business-bottom-action-bar">
        <button
          type="button"
          onClick={() => setViewMode('create')}
          className="business-btn-create"
          style={{ width: '100%', padding: 12 }}
        >
          <Plus size={16} /> Create New Organisation
        </button>
      </footer>
    </div>
  );
};
