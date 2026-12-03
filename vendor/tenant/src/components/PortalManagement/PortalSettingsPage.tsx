import React from 'react';
import {
  ConfirmModal,
  ImageUpload,
  Portals3DIcon,
  Select,
} from '@geeksman/core-ui';
import type { PortalLandingMode, TenantPortalRecord } from '../../types/portal';
import type { PortalFormState } from './PortalManagement.types';
import './PortalManagement.css';

const LANDING_MODE_OPTIONS = [
  { value: 'AGENT', label: 'Direct Conversational Agent UI' },
  { value: 'DASHBOARD', label: 'Portal Dashboard' },
  { value: 'CUSTOM_ROUTE', label: 'Custom Route Path' },
];

const CUSTOMER_TAB_OPTIONS = [
  { value: 'chat', label: 'Agent Chat First' },
  { value: 'catalog', label: 'Catalog First' },
  { value: 'tickets', label: 'Support Tickets First' },
];

const SAMWAD_TAB_OPTIONS = [
  { value: 'chats', label: 'Chats Inbox' },
  { value: 'agents', label: 'AI & Workflow Agents' },
  { value: 'contacts', label: 'Contacts' },
];

export interface PortalSettingsPageProps {
  selectedPortal: TenantPortalRecord;
  formData: PortalFormState;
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
  const agentOptions = (selectedPortal?.available_agents || []).map((a) => ({
    value: a.id,
    label: `${a.name} (${a.route})`,
  }));

  const routeOptions = (selectedPortal?.available_routes || []).map((r) => ({
    value: r.route,
    label: `${r.label} (${r.route})`,
  }));

  const formatLabel = (key: string) =>
    key.replace(/_/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase());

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
              {selectedPortal.logo_url ? (
                <img
                  src={selectedPortal.logo_url}
                  alt={selectedPortal.display_name}
                  className="ptl-datacard-logo-img"
                />
              ) : (
                <Portals3DIcon size={36} />
              )}
            </div>
            <div>
              <div className="ptl-window-title-row">
                <h2 className="ptl-page-title">{selectedPortal.display_name}</h2>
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
              <h3 className="ptl-card-title">Landing Experience & Dynamic Route Configuration</h3>
              <p className="ptl-card-sub">
                Controls which screen users land on upon login. Configured canonical routes like /agent/ticket sync in real time.
              </p>
            </div>
          </div>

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

          <div className="ptl-toggle-row" style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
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
        </div>

        {/* Card 2: Visible Agent Modules */}
        {selectedPortal.available_agents && selectedPortal.available_agents.length > 0 && (
          <div className="ptl-card">
            <div className="ptl-card-head">
              <div>
                <h3 className="ptl-card-title">Visible Agent Modules</h3>
                <p className="ptl-card-sub">
                  Select which agents appear in the portal hub. Leave all unchecked to show all available agents.
                </p>
              </div>
            </div>
            <div className="ptl-checkbox-grid">
              {selectedPortal.available_agents.map((agent) => (
                <label key={agent.id} className="ptl-checkbox-item">
                  <input
                    type="checkbox"
                    checked={formData.visible_agents.includes(agent.id)}
                    onChange={() => onToggleVisibleAgent(agent.id)}
                  />
                  <div>
                    <span className="ptl-checkbox-label">{agent.name}</span>
                    <span className="ptl-checkbox-sub">{agent.route}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Card 3: Branding & Portal Settings */}
        <div className="ptl-card">
          <div className="ptl-card-head">
            <div>
              <h3 className="ptl-card-title">Branding & Portal Feature Settings</h3>
              <p className="ptl-card-sub">
                Customize portal theme colors, logos, and operational feature switches.
              </p>
            </div>
          </div>

          <div className="ptl-field-grid">
            <div className="ptl-field">
              <label className="ptl-label" htmlFor="ptl-page-app-name-input">Portal App Name</label>
              <input
                id="ptl-page-app-name-input"
                className="ptl-input"
                value={formData.app_name}
                onChange={(e) => onFieldChange('app_name', e.target.value)}
                placeholder={selectedPortal.display_name}
              />
            </div>

            <div className="ptl-field">
              <label className="ptl-label" htmlFor="ptl-page-theme-color-input">Theme Accent Color</label>
              <input
                id="ptl-page-theme-color-input"
                className="ptl-input"
                value={formData.theme_color}
                onChange={(e) => onFieldChange('theme_color', e.target.value)}
                placeholder="#4f46e5 or #008069"
              />
            </div>

            <div className="ptl-field">
              <label className="ptl-label">Portal Logo</label>
              <ImageUpload
                folder="portal-logos"
                value={formData.logo_url ? [formData.logo_url] : []}
                onChange={(urls) => onFieldChange('logo_url', Array.isArray(urls) && urls.length > 0 ? urls[0] : '')}
              />
            </div>
          </div>

          {/* Module-Specific Presets */}
          {selectedPortal.portal_code === 'customer' && (
            <div className="ptl-field-grid" style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
              <div className="ptl-field">
                <label className="ptl-label">Default Customer Agent Tab</label>
                <Select
                  value={formData.settings?.default_agent_tab || 'chat'}
                  onChange={(val) => onSettingChange('default_agent_tab', val)}
                  options={CUSTOMER_TAB_OPTIONS}
                />
              </div>
            </div>
          )}

          {selectedPortal.portal_code === 'samwad' && (
            <div className="ptl-field-grid" style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
              <div className="ptl-field">
                <label className="ptl-label">Default Workspace Tab</label>
                <Select
                  value={formData.settings?.default_workspace_tab || 'chats'}
                  onChange={(val) => onSettingChange('default_workspace_tab', val)}
                  options={SAMWAD_TAB_OPTIONS}
                />
              </div>
            </div>
          )}

          {/* Dynamic Feature Switches */}
          <div className="ptl-checkbox-grid" style={{ marginTop: '1.25rem' }}>
            {Object.entries(formData.settings || {})
              .filter(([, val]) => typeof val === 'boolean')
              .map(([key, val]) => (
                <label key={key} className="ptl-checkbox-item">
                  <input
                    type="checkbox"
                    checked={Boolean(val)}
                    onChange={(e) => onSettingChange(key, e.target.checked)}
                  />
                  <span>{formatLabel(key)}</span>
                </label>
              ))}
          </div>
        </div>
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
