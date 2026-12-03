import React from 'react';
import {
  ConfirmModal,
  ImageUpload,
  Portals3DIcon,
  Select,
} from '@geeksman/core-ui';
import type { PortalLandingMode, TenantPortalRecord } from '../../types/portal';
import type { PortalFormState } from './PortalManagement.types';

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

export interface PortalEditorWindowProps {
  selectedPortal: TenantPortalRecord;
  formData: PortalFormState;
  saving: boolean;
  isResetConfirmOpen: boolean;
  onClose: () => void;
  onFieldChange: <K extends keyof PortalFormState>(field: K, value: PortalFormState[K]) => void;
  onSettingChange: (key: string, value: any) => void;
  onToggleVisibleAgent: (agentId: string) => void;
  onSave: () => void;
  onOpenResetConfirm: () => void;
  onCloseResetConfirm: () => void;
  onConfirmReset: () => void;
}

export const PortalEditorWindow: React.FC<PortalEditorWindowProps> = ({
  selectedPortal,
  formData,
  saving,
  isResetConfirmOpen,
  onClose,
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
    <div className="ptl-window-backdrop" onClick={onClose}>
      <div
        className="ptl-window-container"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ptl-window-title"
      >
        {/* Window Header */}
        <div className="ptl-window-header">
          <div className="ptl-window-header-left">
            <div className="ptl-window-avatar">
              {selectedPortal.logo_url ? (
                <img
                  src={selectedPortal.logo_url}
                  alt={selectedPortal.display_name}
                  className="ptl-window-logo-img"
                />
              ) : (
                <Portals3DIcon size={36} />
              )}
            </div>
            <div>
              <div className="ptl-window-title-row">
                <h2 id="ptl-window-title" className="ptl-window-title">
                  {selectedPortal.display_name}
                </h2>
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
              <p className="ptl-window-sub">
                {selectedPortal.description ||
                  `Configure settings, landing mode, and modular features for ${selectedPortal.portal_code}.`}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="ptl-window-close-btn"
            onClick={onClose}
            aria-label="Close settings window"
          >
            &times;
          </button>
        </div>

        {/* Window Body: Card-Wise Settings */}
        <div className="ptl-window-body">
          {/* Card 1: Portal Active Status & Identity */}
          <div className="ptl-card">
            <div className="ptl-card-head">
              <div>
                <h3 className="ptl-card-title">Portal Active Status & Identity</h3>
                <p className="ptl-card-sub">
                  Enable or pause portal access and customize base tenant branding names.
                </p>
              </div>
            </div>

            <div className="ptl-toggle-row">
              <div>
                <div className="ptl-toggle-title">Portal Active Status</div>
                <div className="ptl-toggle-desc">
                  When enabled, users and customers can navigate to this portal.
                </div>
              </div>
              <input
                type="checkbox"
                aria-label="Enable portal"
                checked={formData.is_enabled}
                onChange={(e) => onFieldChange('is_enabled', e.target.checked)}
              />
            </div>

            <div className="ptl-field-grid" style={{ marginTop: '1rem' }}>
              <div className="ptl-field">
                <label className="ptl-label" htmlFor="ptl-disp-name">Display Name</label>
                <input
                  id="ptl-disp-name"
                  className="ptl-input"
                  value={formData.display_name}
                  onChange={(e) => onFieldChange('display_name', e.target.value)}
                  placeholder={selectedPortal.display_name}
                />
              </div>
              <div className="ptl-field">
                <label className="ptl-label" htmlFor="ptl-app-name">Tenant App Name</label>
                <input
                  id="ptl-app-name"
                  className="ptl-input"
                  value={formData.app_name}
                  onChange={(e) => onFieldChange('app_name', e.target.value)}
                  placeholder={selectedPortal.display_name}
                />
              </div>
            </div>
          </div>

          {/* Card 2: Landing Experience & Dynamic Route Configuration */}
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
                    const mode = (val as PortalLandingMode) || 'AGENT';
                    onFieldChange('landing_mode', mode);
                    if (mode === 'AGENT') {
                      const firstAgent = selectedPortal.available_agents?.[0];
                      if (firstAgent) {
                        onFieldChange('default_agent_id', firstAgent.id);
                        onFieldChange('default_route', firstAgent.route);
                      }
                    } else if (mode === 'DASHBOARD' && selectedPortal.available_routes?.[0]?.route) {
                      onFieldChange('default_route', selectedPortal.available_routes[0].route);
                    }
                  }}
                  options={LANDING_MODE_OPTIONS}
                  placeholder="Select landing mode"
                />
              </div>

              {formData.landing_mode === 'AGENT' && (
                <div className="ptl-field">
                  <label className="ptl-label">Default Support / Workflow Agent</label>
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
                <label className="ptl-label" htmlFor="ptl-default-route-input">
                  Default Landing Route URL
                </label>
                <input
                  id="ptl-default-route-input"
                  className="ptl-input ptl-code-font"
                  value={formData.default_route}
                  onChange={(e) => onFieldChange('default_route', e.target.value)}
                  placeholder="/agent/ticket or /home"
                />
              </div>
            </div>
          </div>

          {/* Card 3: Visible Agent Modules */}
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
                      <div className="ptl-agent-item-title">{agent.name}</div>
                      <div className="ptl-agent-item-route">{agent.route}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Card 4: Branding & Feature Settings */}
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
                <label className="ptl-label" htmlFor="ptl-theme-color">
                  Theme Accent Color
                </label>
                <input
                  id="ptl-theme-color"
                  className="ptl-input"
                  value={formData.theme_color}
                  onChange={(e) => onFieldChange('theme_color', e.target.value)}
                  placeholder="#4f46e5 or #008069"
                />
              </div>
              <div className="ptl-field">
                <ImageUpload
                  folder="portal-branding"
                  label="Portal Logo"
                  value={formData.logo_url ? [formData.logo_url] : []}
                  onChange={(urls) => onFieldChange('logo_url', urls[0] || '')}
                  maxFiles={1}
                />
              </div>
            </div>

            {selectedPortal.portal_code === 'customer' && (
              <div className="ptl-field-grid" style={{ marginTop: '0.75rem' }}>
                <div className="ptl-field">
                  <label className="ptl-label">Default Customer Agent Tab</label>
                  <Select
                    value={String(formData.settings.default_agent_tab || 'chat')}
                    onChange={(val) => onSettingChange('default_agent_tab', val)}
                    options={CUSTOMER_TAB_OPTIONS}
                  />
                </div>
              </div>
            )}

            {selectedPortal.portal_code === 'samwad' && (
              <div className="ptl-field-grid" style={{ marginTop: '0.75rem' }}>
                <div className="ptl-field">
                  <label className="ptl-label">Default Workspace Tab</label>
                  <Select
                    value={String(formData.settings.default_workspace_tab || 'chats')}
                    onChange={(val) => onSettingChange('default_workspace_tab', val)}
                    options={SAMWAD_TAB_OPTIONS}
                  />
                </div>
              </div>
            )}

            <div className="ptl-checkbox-grid" style={{ marginTop: '1rem' }}>
              {Object.entries(formData.settings)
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

        {/* Window Footer Actions */}
        <div className="ptl-window-footer">
          <button
            type="button"
            className="ptl-btn ptl-btn-danger-outline"
            onClick={onOpenResetConfirm}
            disabled={saving}
          >
            Reset to Defaults
          </button>
          <div className="ptl-window-footer-right">
            <button
              type="button"
              className="ptl-btn ptl-btn-secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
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
