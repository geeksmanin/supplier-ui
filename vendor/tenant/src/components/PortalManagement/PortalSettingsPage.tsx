import React, { useState } from 'react';
import {
  ConfirmModal,
  Select,
} from '@geeksman/core-ui';
import type { NotificationCapabilities, PortalLandingMode, TenantPortalRecord } from '../../types/portal';
import type { PortalFormState } from './PortalManagement.types';
import { PortalSettingsSections } from './PortalSettingsSections';
import { PortalLogoAvatar, getPortalDisplayName } from './PortalLogoAvatar';
import './PortalManagement.css';

const LANDING_MODE_OPTIONS = [
  { value: 'AGENT', label: 'Direct Conversational Agent UI' },
  { value: 'DASHBOARD', label: 'Portal Dashboard' },
  { value: 'CUSTOM_ROUTE', label: 'Custom Route Path' },
];

export interface PortalSettingsPageProps {
  selectedPortal: TenantPortalRecord;
  formData: PortalFormState;
  authCapabilities?: NotificationCapabilities | null;
  saving: boolean;
  isResetConfirmOpen: boolean;
  onBack: () => void;
  onFieldChange: <K extends keyof PortalFormState>(field: K, value: PortalFormState[K]) => void;
  onSettingChange: (key: string, value: any) => void;
  onToggleVisibleAgent: (agentId: string) => void;
  onSave: () => void;
  onOpenResetConfirm: () => void;
  onCloseResetConfirm: () => void;
  onConfirmReset: () => void;
}

export const PortalSettingsPage: React.FC<PortalSettingsPageProps> = ({
  selectedPortal,
  formData,
  authCapabilities = null,
  saving,
  isResetConfirmOpen,
  onBack,
  onFieldChange,
  onSettingChange,
  onToggleVisibleAgent,
  onSave,
  onOpenResetConfirm,
  onCloseResetConfirm,
  onConfirmReset,
}) => {
  const [editingRouting, setEditingRouting] = useState(false);

  const handleCardSave = async (done: () => void) => {
    await Promise.resolve(onSave());
    done();
  };

  const agentOptions = (selectedPortal?.available_agents || []).map((a) => ({
    value: a.id,
    label: `${a.name} (${a.route})`,
  }));

  const routeOptions = (selectedPortal?.available_routes || []).map((r) => ({
    value: r.route,
    label: `${r.label} (${r.route})`,
  }));

  return (
    <div className="ptl-page-container">
      {/* Page Header Bar */}
      <div className="ptl-page-header">
        <div className="ptl-page-header-left">
          <button
            type="button"
            className="ptl-btn ptl-btn-secondary ptl-back-btn"
            onClick={onBack}
          >
            &larr; Back to Portals
          </button>
          <div className="ptl-page-header-branding">
            <div className="ptl-datacard-logo-wrap" style={{ width: '48px', height: '48px' }}>
              <PortalLogoAvatar
                portalCode={selectedPortal.portal_code}
                logoUrl={selectedPortal.logo_url}
                displayName={getPortalDisplayName(selectedPortal)}
                size={36}
              />
            </div>
            <div>
              <div className="ptl-window-title-row">
                <h2 className="ptl-page-title">{getPortalDisplayName(selectedPortal)}</h2>
                <span
                  className={`ptl-badge ${
                    formData.is_enabled ? 'ptl-badge-active' : 'ptl-badge-disabled'
                  }`}
                >
                  {formData.is_enabled ? 'Active' : 'Disabled'}
                </span>
                <span className="ptl-badge ptl-badge-mode">
                  {selectedPortal.app_repo || selectedPortal.portal_code}
                </span>
              </div>
              <p className="ptl-page-sub">
                {selectedPortal.description || `Configure ${selectedPortal.display_name} settings.`}
              </p>
            </div>
          </div>
        </div>

        <div className="ptl-page-header-actions">
          <button
            type="button"
            className="ptl-btn ptl-btn-danger-outline"
            onClick={onOpenResetConfirm}
            disabled={saving}
          >
            Reset to Defaults
          </button>
          <button
            type="button"
            className="ptl-btn ptl-btn-primary"
            data-testid="save-portal-settings-btn"
            onClick={onSave}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Portal Settings'}
          </button>
        </div>
      </div>

      {/* Main Settings Grid */}
      <div className="ptl-page-body">
        {/* Card 1: Landing Experience & Canonical Route */}
        <div className="ptl-card">
          <div className="ptl-card-head">
            <div>
              <h3 className="ptl-card-title">Landing Experience &amp; Route</h3>
              <p className="ptl-card-sub">
                Controls login landing screen and canonical routes.
              </p>
            </div>
            <div className="ptl-card-actions">
              {!editingRouting ? (
                <button
                  type="button"
                  className="ptl-btn ptl-btn-secondary ptl-btn-sm"
                  data-testid="edit-routing-card-btn"
                  onClick={() => setEditingRouting(true)}
                >
                  Edit
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="ptl-btn ptl-btn-secondary ptl-btn-sm"
                    disabled={saving}
                    onClick={() => setEditingRouting(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="ptl-btn ptl-btn-primary ptl-btn-sm"
                    data-testid="save-routing-card-btn"
                    disabled={saving}
                    onClick={() => void handleCardSave(() => setEditingRouting(false))}
                  >
                    {saving ? 'Saving...' : 'Save'}
                  </button>
                </>
              )}
            </div>
          </div>

          <fieldset className="ptl-card-fieldset" disabled={!editingRouting}>
          <div className="ptl-field-grid">
            <div className="ptl-field">
              <label className="ptl-label">Landing Mode</label>
              <Select
                value={formData.landing_mode}
                onChange={(val) => {
                  const mode = (val as PortalLandingMode) || 'DASHBOARD';
                  onFieldChange('landing_mode', mode);
                  if (mode === 'DASHBOARD') {
                    const fallback = selectedPortal.available_routes?.[0]?.route || '/home';
                    onFieldChange('default_route', fallback);
                  }
                }}
                options={LANDING_MODE_OPTIONS}
                placeholder="Select landing mode"
              />
            </div>

            {formData.landing_mode === 'AGENT' && (
              <div className="ptl-field">
                <label className="ptl-label">Default Support / Operational Agent</label>
                <Select
                  value={formData.default_agent_id}
                  onChange={(agentId) => {
                    const chosenId = String(agentId || '');
                    onFieldChange('default_agent_id', chosenId);
                    const match = selectedPortal.available_agents?.find((a) => a.id === chosenId);
                    if (match?.route) {
                      onFieldChange('default_route', match.route);
                    }
                  }}
                  options={agentOptions}
                  placeholder="Select default Agent UI"
                />
              </div>
            )}

            {routeOptions.length > 0 && (
              <div className="ptl-field">
                <label className="ptl-label">Quick Landing Route Preset</label>
                <Select
                  value={formData.default_route}
                  onChange={(route) => onFieldChange('default_route', String(route || '/'))}
                  options={routeOptions}
                  placeholder="Select preset route"
                />
              </div>
            )}

            <div className="ptl-field">
              <label className="ptl-label" htmlFor="ptl-page-default-route-input">Default Landing Route URL</label>
              <input
                id="ptl-page-default-route-input"
                className="ptl-input"
                value={formData.default_route}
                onChange={(e) => onFieldChange('default_route', e.target.value)}
                placeholder="/home or /agent/ticket"
              />
            </div>
          </div>

          <div className="ptl-toggle-row" style={{ marginTop: '0.65rem' }}>
            <div>
              <div className="ptl-toggle-title">Portal Active Status</div>
              <div className="ptl-toggle-desc">Enable or pause access to this portal for your tenant.</div>
            </div>
            <input
              type="checkbox"
              aria-label="Enable portal"
              checked={formData.is_enabled}
              onChange={(e) => onFieldChange('is_enabled', e.target.checked)}
            />
          </div>
          </fieldset>
        </div>

        {/* Common Portal Settings & Agent-Wise Settings */}
        <PortalSettingsSections
          selectedPortal={selectedPortal}
          formData={formData}
          authCapabilities={authCapabilities}
          saving={saving}
          onSave={onSave}
          idPrefix="ptl-page"
          showAppNameInput={true}
          onFieldChange={onFieldChange}
          onSettingChange={onSettingChange}
          onToggleVisibleAgent={onToggleVisibleAgent}
        />
      </div>

      <ConfirmModal
        isOpen={isResetConfirmOpen}
        title="Reset Portal Settings"
        message={`Restore ${selectedPortal?.display_name || 'this portal'} back to canonical defaults?`}
        confirmText="Reset"
        variant="danger"
        onConfirm={onConfirmReset}
        onCancel={onCloseResetConfirm}
      />
    </div>
  );
};
