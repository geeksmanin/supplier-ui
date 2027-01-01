import React, { useState, useMemo } from 'react';
import {
  CardDataList,
  Select,
} from '@geeksman/core-ui';
import type { TenantPortalRecord } from '../../types/portal';
import type { PortalManagementViewProps } from './PortalManagement.types';
import { PortalSettingsPage } from './PortalSettingsPage';
import { RegisterPortalModal } from './RegisterPortalModal';
import { PortalLogoAvatar, getPortalDisplayName } from './PortalLogoAvatar';
import { resolvePortalDistribution } from '../../utils/portalDistribution';
import './PortalManagement.css';

export const PortalManagementDesktop: React.FC<PortalManagementViewProps> = ({
  portals,
  selectedPortal,
  formData,
  registerForm,
  loading,
  saving,
  authCapabilities,
  searchQuery,
  isPlatformAdmin,
  isRegisterModalOpen,
  isResetConfirmOpen,
  isEditorOpen,
  onSearchChange,
  onSelectPortal,
  onCloseEditor,
  onRefresh,
  onFieldChange,
  onRegisterFieldChange,
  onSettingChange,
  onToggleVisibleAgent,
  onToggleCustomerAgents,
  onSave,
  onOpenResetConfirm,
  onCloseResetConfirm,
  onConfirmReset,
  onOpenRegisterModal,
  onCloseRegisterModal,
  onRegisterSubmit,
}) => {
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'DISABLED'>('ALL');

  const filteredPortals = useMemo(() => {
    return portals.filter((p) => {
      if (statusFilter === 'ACTIVE' && !p.is_enabled) return false;
      if (statusFilter === 'DISABLED' && p.is_enabled) return false;
      return true;
    });
  }, [portals, statusFilter]);

  const renderPortalCard = (portal: TenantPortalRecord) => {
    const isSelected = selectedPortal?.portal_code === portal.portal_code;
    const displayName = getPortalDisplayName(portal);
    const dist = resolvePortalDistribution(portal);
    const storeBadges = [
      dist.androidStoreUrl ? { label: 'Android', url: dist.androidStoreUrl } : null,
      dist.msStoreUrl ? { label: 'Windows', url: dist.msStoreUrl } : null,
      dist.iosStoreUrl ? { label: 'iOS', url: dist.iosStoreUrl } : null,
      dist.macosDownloadUrl ? { label: 'macOS', url: dist.macosDownloadUrl } : null,
      dist.linuxDownloadUrl ? { label: 'Linux', url: dist.linuxDownloadUrl } : null,
    ].filter(Boolean) as Array<{ label: string; url: string }>;
    return (
      <div
        key={portal.portal_code}
        id={`row-${portal.portal_code}`}
        data-testid={`portal-row-${portal.portal_code}`}
        className={`ptl-datacard ${isSelected ? 'is-selected' : ''}`}
        onClick={() => onSelectPortal(portal.portal_code, true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectPortal(portal.portal_code, true);
          }
        }}
      >
        <div className="ptl-datacard-header">
          <div className="ptl-datacard-brand">
            <div className="ptl-datacard-logo-wrap">
              <PortalLogoAvatar
                portalCode={portal.portal_code}
                logoUrl={portal.logo_url}
                displayName={displayName}
                size={44}
              />
            </div>
            <div>
              <div className="ptl-datacard-code-row">
                <span className="ptl-datacard-code">{portal.portal_code}</span>
                <span
                  className={`ptl-badge ${
                    portal.is_enabled ? 'ptl-badge-active' : 'ptl-badge-disabled'
                  }`}
                >
                  {portal.is_enabled ? 'Active' : 'Disabled'}
                </span>
              </div>
              <h4 className="ptl-datacard-title">{displayName}</h4>
            </div>
          </div>
          <span className="ptl-badge ptl-badge-mode">
            {portal.app_repo || portal.portal_code}
          </span>
        </div>

        <div className="ptl-datacard-body">
          <p className="ptl-datacard-desc">
            {portal.description || `Manage settings for ${displayName}.`}
          </p>

          <div className="ptl-datacard-telemetry">
            <div className="ptl-telemetry-row">
              <span className="ptl-telemetry-label">Landing Mode:</span>
              <span className="ptl-telemetry-value">{portal.landing_mode}</span>
            </div>
            <div className="ptl-telemetry-row">
              <span className="ptl-telemetry-label">Default Route:</span>
              <span className="ptl-telemetry-value ptl-code-font">{portal.default_route}</span>
            </div>
            <div className="ptl-telemetry-row">
              <span className="ptl-telemetry-label">Web URL:</span>
              <a
                href={dist.webUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="ptl-telemetry-value ptl-code-font"
                style={{ color: '#2563eb', textDecoration: 'underline', overflow: 'hidden', textOverflow: 'ellipsis' }}
              >
                {dist.webUrl}
              </a>
            </div>
          </div>
          {storeBadges.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
              {storeBadges.map((b) => (
                <a
                  key={b.label}
                  href={b.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="ptl-badge ptl-badge-mode"
                  style={{ textDecoration: 'none' }}
                >
                  {b.label}
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="ptl-datacard-footer">
          <span className="ptl-action-link">Configure Settings &rarr;</span>
        </div>
      </div>
    );
  };

  const renderPortalListItem = (portal: TenantPortalRecord) => {
    const isSelected = selectedPortal?.portal_code === portal.portal_code;
    const displayName = getPortalDisplayName(portal);
    return (
      <div
        key={portal.portal_code}
        id={`row-${portal.portal_code}`}
        data-testid={`portal-row-${portal.portal_code}`}
        className={`ptl-datalist-row ${isSelected ? 'is-selected' : ''}`}
        onClick={() => onSelectPortal(portal.portal_code, true)}
        role="button"
        tabIndex={0}
      >
        <div className="ptl-datalist-row-left">
          <div className="ptl-datacard-logo-wrap" style={{ width: '42px', height: '42px' }}>
            <PortalLogoAvatar
              portalCode={portal.portal_code}
              logoUrl={portal.logo_url}
              displayName={displayName}
              size={30}
            />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="ptl-datacard-code">{portal.portal_code}</span>
              <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>{displayName}</strong>
              <span className={`ptl-badge ${portal.is_enabled ? 'ptl-badge-active' : 'ptl-badge-disabled'}`}>
                {portal.is_enabled ? 'Active' : 'Disabled'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px', fontSize: '0.75rem', color: '#64748b' }}>
              <span>Repo: <strong>{portal.app_repo || portal.portal_code}</strong></span>
              <span>•</span>
              <span>Landing: <span className="ptl-code-font">{portal.default_route}</span></span>
            </div>
          </div>
        </div>

        <div className="ptl-datalist-row-right">
          <button
            type="button"
            className="ptl-btn ptl-btn-secondary"
            style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectPortal(portal.portal_code, true);
            }}
          >
            Configure Settings
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="ptl-shell">
      {/* Full-screen Portal Settings View */}
      {isEditorOpen && selectedPortal ? (
        <PortalSettingsPage
          selectedPortal={selectedPortal}
          formData={formData}
          authCapabilities={authCapabilities}
          saving={saving}
          isResetConfirmOpen={isResetConfirmOpen}
          onBack={onCloseEditor}
          onFieldChange={onFieldChange}
          onSettingChange={onSettingChange}
          onToggleVisibleAgent={onToggleVisibleAgent}
          onToggleCustomerAgents={onToggleCustomerAgents}
          onSave={onSave}
          onOpenResetConfirm={onOpenResetConfirm}
          onCloseResetConfirm={onCloseResetConfirm}
          onConfirmReset={onConfirmReset}
        />
      ) : (
        <CardDataList
          items={filteredPortals}
          renderCard={renderPortalCard}
          renderListItem={renderPortalListItem}
          enableViewModeToggle={true}
          defaultViewMode="grid"
          minCardWidth="340px"
          keyExtractor={(p) => p.portal_code}
          searchPlaceholder="Search apps by name, code, description..."
          searchTerm={searchQuery}
          onSearchChange={onSearchChange}
          loading={loading}
          onRefresh={onRefresh}
          title="Apps"
          subtitle="Manage customer, staff, supplier, and POS web app entrypoints and landing experiences."
          filterSlot={
            <div style={{ width: '160px' }}>
              <Select
                value={statusFilter}
                onChange={(val) => setStatusFilter(val as any)}
                options={[
                  { value: 'ALL', label: 'All Statuses' },
                  { value: 'ACTIVE', label: 'Active Only' },
                  { value: 'DISABLED', label: 'Disabled Only' },
                ]}
                placeholder="Status"
              />
            </div>
          }
          actionSlot={
            isPlatformAdmin ? (
              <button
                type="button"
                className="ptl-btn ptl-btn-primary"
                onClick={onOpenRegisterModal}
              >
                + Register App
              </button>
            ) : null
          }
          emptyTitle="No Apps Found"
          emptyMessage={
            searchQuery || statusFilter !== 'ALL'
              ? 'No apps match the specified filters. Try resetting search.'
              : 'No registered apps found for this tenant.'
          }
        />
      )}

      {/* Platform Admin Register Portal Modal */}
      <RegisterPortalModal
        key={isRegisterModalOpen ? 'register-open' : 'register-closed'}
        isOpen={isRegisterModalOpen}
        saving={saving}
        form={registerForm}
        onFieldChange={onRegisterFieldChange}
        onClose={onCloseRegisterModal}
        onSubmit={onRegisterSubmit}
      />
    </div>
  );
};
