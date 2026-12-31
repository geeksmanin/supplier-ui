import React from 'react';
import {
  Search,
  Plus,
  Edit3,
  Building2,
  CheckCircle,
  RefreshCw,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { resolveMediaUrl } from '@geeksman/core-ui';
import { BusinessWorkspaceViewProps } from './useBusinessWorkspace';
import { QuickGstOnboardingCard } from '../cards/QuickGstOnboardingCard';
import { BusinessProfileStream } from '../agents/staff/BusinessProfileStream';
import { BusinessOnboardingChatStream } from '../agents/staff/BusinessOnboardingChatStream';
import './BusinessWorkspace.css';
import '../cards/ProfileAgentCards.css';

export const BusinessWorkspaceDesktop: React.FC<BusinessWorkspaceViewProps> = ({
  organisations,
  filteredOrganisations,
  activeBusiness,
  selectedId,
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
}) => {
  return (
    <div className="business-workspace-container">
      <div className="business-split-body business-workspace-body">
        <aside className="business-left-selector business-left-panel">
          <header className="business-full-header">
            <div className="business-full-header-left">
              <Building2 size={20} color="var(--header-icon, #ffffff)" style={{ flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <div className="business-full-header-title">
                  <span>My Businesses</span>
                  {organisations.length > 0 && (
                    <span className="business-pill-badge business-badge-translucent">
                      {organisations.length}
                    </span>
                  )}
                </div>
                <div className="business-full-header-sub">
                  Corporate profiles & GSTIN
                </div>
              </div>
            </div>

            <div className="business-full-header-right">
              <button
                type="button"
                onClick={handleRefresh}
                title="Refresh Directory"
                className="business-btn-update business-btn-translucent"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>
          </header>

          <div className="business-left-search-wrap">
            <Search size={15} color="var(--text-secondary)" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search companies or GSTIN..."
              className="business-search-input"
            />
          </div>

          <div className="business-directory-list">
            <div
              id="pinned-onboard-business-btn"
              role="button"
              tabIndex={0}
              className="business-card-item business-card-onboard-row"
              onClick={() => setViewMode('create')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setViewMode('create');
                }
              }}
            >
              <div className="business-avatar-badge onboard">
                <Plus size={18} />
              </div>

              <div className="business-item-info">
                <div className="business-item-name">
                  <span className="business-item-name-text" style={{ color: 'var(--primary, #008069)' }}>
                    Onboard New Business
                  </span>
                  <ChevronRight size={14} color="var(--primary, #008069)" style={{ flexShrink: 0 }} />
                </div>
                <div className="business-item-sub">Instant KYC & statutory setup</div>
              </div>
            </div>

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
              <div className="business-empty-sub" style={{ textAlign: 'center', padding: '24px 12px' }}>
                {searchQuery ? 'No matching organisations found.' : 'No companies added yet.'}
              </div>
            ) : (
              filteredOrganisations.map((org) => {
                const isSelected = selectedId === org.id;
                return (
                  <div
                    key={org.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Select organisation ${org.trade_name || org.name}`}
                    onClick={() => handleSelectOrg(org.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectOrg(org.id);
                      }
                    }}
                    className={`business-card-item ${isSelected ? 'selected' : ''}`}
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
                        <span className="business-item-name-text">{org.name || org.trade_name}</span>
                        {org.is_primary && (
                          <span className="business-pill-badge primary" style={{ flexShrink: 0 }}>Primary</span>
                        )}
                      </div>

                      <div className="business-item-sub">
                        {org.short_address || (org.gstin ? `GSTIN: ${org.gstin}` : 'Business Profile')}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        <main className="business-right-canvas">
          {viewMode === 'create' ? (
            <BusinessOnboardingChatStream
              profileApi={profileApi}
              onSuccess={handleFormSuccess}
              onBack={() => setViewMode('view')}
              isMobile={false}
            />
          ) : viewMode === 'update' && activeBusiness ? (
            <BusinessOnboardingChatStream
              profileApi={profileApi}
              initialData={activeBusiness}
              isEdit={true}
              onSuccess={handleFormSuccess}
              onBack={() => setViewMode('view')}
              isMobile={false}
            />
          ) : activeBusiness ? (
            <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <BusinessProfileStream
                key={activeBusiness.id}
                business={activeBusiness}
                isPrimary={activeBusiness.is_primary}
                canManage={canManageActiveBusiness}
                onBusinessUpdated={handleRefresh}
                onEdit={() => setViewMode('update')}
                onSetPrimary={handleSetPrimary}
              />
            </div>
          ) : (
            <div className="business-empty-state-box">
              <div className="business-empty-icon-wrap">
                <Sparkles size={36} color="var(--primary)" />
              </div>
              <div className="business-empty-title">No Business Selected</div>
              <div className="business-empty-sub">
                Select an organisation from the left panel or click Onboard New Business to register your company.
              </div>
              <button
                type="button"
                onClick={() => setViewMode('create')}
                className="profile-card-btn-action"
                style={{
                  marginTop: 16,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 20px',
                  borderRadius: 12,
                  backgroundColor: 'var(--primary)',
                  color: 'var(--text-inverse)',
                  border: 'none',
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Plus size={16} /> Onboard New Business
              </button>
            </div>
          )}

          {viewMode === 'view' && (
            <footer className="business-bottom-action-bar">
              <button
                key="btn-action-create-new"
                type="button"
                onClick={() => setViewMode('create')}
                className="business-btn-create"
              >
                <Plus size={16} /> Create New Organisation
              </button>

              <button
                key="btn-action-update-org"
                type="button"
                disabled={!activeBusiness || !canManageActiveBusiness}
                title={
                  activeBusiness && !canManageActiveBusiness
                    ? 'Only the Primary Contact can update this organisation'
                    : undefined
                }
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!canManageActiveBusiness) return;
                  setViewMode('update');
                }}
                className="business-btn-update"
                id="btn-update-organisation"
              >
                <Edit3 size={15} /> Update Organisation
              </button>
            </footer>
          )}
        </main>
      </div>
    </div>
  );
};
