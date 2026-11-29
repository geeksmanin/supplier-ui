import React from 'react';
import {
  Portals3DIcon,
  SearchInput,
} from '@geeksman/core-ui';
import type { PortalManagementViewProps } from './PortalManagement.types';
import { PortalEditorWindow } from './PortalEditorWindow';
import { RegisterPortalModal } from './RegisterPortalModal';
import './PortalManagement.css';

export const PortalManagementDesktop: React.FC<PortalManagementViewProps> = ({
  portals,
  selectedPortal,
  formData,
  registerForm,
  loading,
  saving,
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
  onSave,
  onOpenResetConfirm,
  onCloseResetConfirm,
  onConfirmReset,
  onOpenRegisterModal,
  onCloseRegisterModal,
  onRegisterSubmit,
}) => {
  return (
    <div className="ptl-shell">
      {/* Top Filter & Action Toolbar */}
      <div className="ptl-toolbar">
        <div className="ptl-toolbar-left">
          <Portals3DIcon size={32} />
          <div className="ptl-search-wrap">
            <SearchInput
              value={searchQuery}
              onChange={onSearchChange}
              placeholder="Search registered portals..."
            />
          </div>
          <span className="ptl-badge ptl-badge-mode">
            {portals.length} {portals.length === 1 ? 'Portal' : 'Portals'}
          </span>
        </div>
        <div className="ptl-toolbar-actions">
          <button
            type="button"
            className="ptl-btn ptl-btn-secondary"
            onClick={onRefresh}
            disabled={loading}
          >
            Refresh
          </button>
          {isPlatformAdmin && (
            <button
              type="button"
              className="ptl-btn ptl-btn-primary"
              onClick={onOpenRegisterModal}
            >
              + Register Portal
            </button>
          )}
        </div>
      </div>

      {/* Portals DataList Cards Grid */}
      <div className="ptl-cards-grid" role="list" aria-label="Registered Portals Cards">
        {portals.map((portal) => {
          const isSelected = selectedPortal?.portal_code === portal.portal_code;
          return (
            <div
              key={portal.portal_code}
              id={`row-${portal.portal_code}`}
              data-testid={`portal-card-${portal.portal_code}`}
              className={`ptl-portal-card ${isSelected ? 'is-selected' : ''}`}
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
              <div className="ptl-portal-card-top">
                <div className="ptl-portal-card-icon-wrap">
                  {portal.logo_url ? (
                    <img
                      src={portal.logo_url}
                      alt={portal.display_name}
                      className="ptl-portal-card-logo"
                    />
                  ) : (
                    <Portals3DIcon size={36} />
                  )}
                </div>
                <div className="ptl-portal-card-badges">
                  <span
                    className={`ptl-badge ${
                      portal.is_enabled ? 'ptl-badge-active' : 'ptl-badge-disabled'
                    }`}
                  >
                    {portal.is_enabled ? 'Active' : 'Disabled'}
                  </span>
                  <span className="ptl-badge ptl-badge-mode">
                    {portal.app_repo || portal.portal_code}
                  </span>
                </div>
              </div>

              <div className="ptl-portal-card-body">
                <h4 className="ptl-portal-card-title">{portal.display_name}</h4>
                <div className="ptl-portal-card-code">portal_code: {portal.portal_code}</div>
                <p className="ptl-portal-card-desc">
                  {portal.description || `Manage settings for ${portal.display_name}.`}
                </p>
              </div>

              <div className="ptl-portal-card-footer">
                <div className="ptl-portal-card-meta-item">
                  <span className="ptl-meta-label">Landing Mode:</span>
                  <span className="ptl-meta-value">{portal.landing_mode}</span>
                </div>
                <div className="ptl-portal-card-meta-item">
                  <span className="ptl-meta-label">Default Route:</span>
                  <span className="ptl-meta-value ptl-code-font">{portal.default_route}</span>
                </div>
                <div className="ptl-portal-card-action">
                  <span className="ptl-action-link">Configure Settings &rarr;</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Complete Portal Management Modal / Window with Card-wise Modular Settings */}
      {isEditorOpen && selectedPortal && (
        <PortalEditorWindow
          selectedPortal={selectedPortal}
          formData={formData}
          saving={saving}
          isResetConfirmOpen={isResetConfirmOpen}
          onClose={onCloseEditor}
          onFieldChange={onFieldChange}
          onSettingChange={onSettingChange}
          onToggleVisibleAgent={onToggleVisibleAgent}
          onSave={onSave}
          onOpenResetConfirm={onOpenResetConfirm}
          onCloseResetConfirm={onCloseResetConfirm}
          onConfirmReset={onConfirmReset}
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
