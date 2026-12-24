import React from 'react';
import {
  ConfirmModal,
  MobileBottomBanner,
  MobileFAB,
  MobileSearchBar,
  Select,
} from '@geeksman/core-ui';
import type { PortalLandingMode } from '../../types/portal';
import type { PortalManagementViewProps } from './PortalManagement.types';
import { RegisterPortalModal } from './RegisterPortalModal';
import { PortalLogoAvatar, getPortalDisplayName } from './PortalLogoAvatar';
import {
  AGENT_SCOPED_SETTING_KEYS,
  mergeAvailableAgents,
  renderAgentSpecificSettings,
} from './PortalSettingsSections';
import './PortalManagement.css';

const LANDING_MODE_OPTIONS = [
  { value: 'AGENT', label: 'Direct Agent UI' },
  { value: 'DASHBOARD', label: 'Portal Dashboard' },
  { value: 'CUSTOM_ROUTE', label: 'Custom Route Path' },
];

export const PortalManagementMobile: React.FC<PortalManagementViewProps> = ({
  portals,
  selectedPortal,
  formData,
  registerForm,
  saving,
  searchQuery,
  isPlatformAdmin,
  isRegisterModalOpen,
  isResetConfirmOpen,
  mobileEditorOpen,
  onSearchChange,
  onSelectPortal,
  onCloseMobileEditor,
  onFieldChange,
  onRegisterFieldChange,
  onSettingChange,
  onToggleVisibleAgent,
  onSaveAndCloseDrawer,
  onOpenResetConfirm,
  onCloseResetConfirm,
  onConfirmReset,
  onOpenRegisterModal,
  onCloseRegisterModal,
  onRegisterSubmit,
}) => {
  const agentOptions = (selectedPortal?.available_agents || []).map((a) => ({
    value: a.id,
    label: `${a.name} (${a.route})`,
  }));

  const routeOptions = (selectedPortal?.available_routes || []).map((r) => ({
    value: r.route,
    label: `${r.label} (${r.route})`,
  }));

  return (
    <div className="ptl-mobile-wrap">
      <MobileSearchBar
        value={searchQuery}
        onChange={onSearchChange}
        placeholder="Search registered portals..."
      />

      <div className="ptl-mobile-cards-wrap">
        {portals.map((portal, index) => (
          <div
            key={portal.portal_code}
            id={`row-${portal.portal_code}`}
            data-testid={`portal-card-mobile-${portal.portal_code}`}
            className="ptl-portal-card"
            onClick={() => onSelectPortal(portal.portal_code, true)}
            role="button"
            tabIndex={0}
          >
            <div className="ptl-portal-card-top">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <span className="ptl-serial-badge">{index + 1}</span>
                <div className="ptl-portal-card-icon-wrap" style={{ width: '40px', height: '40px' }}>
                  <PortalLogoAvatar
                    portalCode={portal.portal_code}
                    logoUrl={portal.logo_url}
                    displayName={getPortalDisplayName(portal)}
                    size={28}
                    imgClassName="ptl-portal-card-logo"
                  />
                </div>
              </div>
              <div className="ptl-portal-card-badges">
                <span className={`ptl-badge ${portal.is_enabled ? 'ptl-badge-active' : 'ptl-badge-disabled'}`}>
                  {portal.is_enabled ? 'Active' : 'Off'}
                </span>
              </div>
            </div>

            <div className="ptl-portal-card-body">
              <h4 className="ptl-portal-card-title">{getPortalDisplayName(portal)}</h4>
              <div className="ptl-portal-card-code">portal_code: {portal.portal_code}</div>
              <div className="ptl-portal-card-meta-item">
                <span className="ptl-meta-label">Landing:</span>
                <span className="ptl-meta-value ptl-code-font">{portal.default_route}</span>
              </div>
            </div>

            <div className="ptl-portal-card-action" style={{ textAlign: 'right' }}>
              <span className="ptl-action-link">Configure Settings &rarr;</span>
            </div>
          </div>
        ))}
      </div>

      {isPlatformAdmin && (
        <MobileFAB label="Register" onClick={onOpenRegisterModal} />
      )}

      {/* Mobile Drawer Editor */}
      <MobileBottomBanner
        isOpen={mobileEditorOpen && Boolean(selectedPortal)}
        onClose={onCloseMobileEditor}
        title={selectedPortal?.display_name || 'Portal Settings'}
      >
        <div className="ptl-mobile-drawer">
          {/* Card 1: Status */}
          <div className="ptl-toggle-row">
            <div>
              <span className="ptl-toggle-title">Portal Active Status</span>
              <div className="ptl-toggle-desc">Enable or pause access to this portal</div>
            </div>
            <input
              type="checkbox"
              checked={formData.is_enabled}
              onChange={(e) => onFieldChange('is_enabled', e.target.checked)}
            />
          </div>

          {/* Card 2: Landing Mode & Route */}
          <div className="ptl-field">
            <label className="ptl-label">Landing Mode</label>
            <Select
              value={formData.landing_mode}
              onChange={(val) => {
                const mode = (val as PortalLandingMode) || 'AGENT';
                onFieldChange('landing_mode', mode);
                if (mode === 'AGENT') {
                  const first = selectedPortal?.available_agents?.[0];
                  if (first) {
                    onFieldChange('default_agent_id', first.id);
                    onFieldChange('default_route', first.route);
                  }
                } else if (mode === 'DASHBOARD' && selectedPortal?.available_routes?.[0]?.route) {
                  onFieldChange('default_route', selectedPortal.available_routes[0].route);
                }
              }}
              options={LANDING_MODE_OPTIONS}
            />
          </div>

          {formData.landing_mode === 'AGENT' && (
            <div className="ptl-field">
              <label className="ptl-label">Default Support / Workflow Agent</label>
              <Select
                value={formData.default_agent_id}
                onChange={(agentId) => {
                  const id = String(agentId || '');
                  onFieldChange('default_agent_id', id);
                  const found = selectedPortal?.available_agents?.find((a) => a.id === id);
                  if (found?.route) onFieldChange('default_route', found.route);
                }}
                options={agentOptions}
              />
            </div>
          )}

          {routeOptions.length > 0 && (
            <div className="ptl-field">
              <label className="ptl-label">Quick Route Preset</label>
              <Select
                value={formData.default_route}
                onChange={(route) => onFieldChange('default_route', String(route || '/'))}
                options={routeOptions}
              />
            </div>
          )}

          <div className="ptl-field">
            <label className="ptl-label">Default Landing Route URL</label>
            <input
              className="ptl-input ptl-code-font"
              value={formData.default_route}
              onChange={(e) => onFieldChange('default_route', e.target.value)}
              placeholder="/agent/ticket"
            />
          </div>

          {/* Card 3: Visible Agents */}
          {selectedPortal?.available_agents && selectedPortal.available_agents.length > 0 && (
            <div className="ptl-field">
              <label className="ptl-label">Visible Agents</label>
              <div className="ptl-checkbox-grid">
                {selectedPortal.available_agents.map((agent) => (
                  <label key={agent.id} className="ptl-checkbox-item">
                    <input
                      type="checkbox"
                      checked={formData.visible_agents.includes(agent.id)}
                      onChange={() => onToggleVisibleAgent(agent.id)}
                    />
                    <span>{agent.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Card 4: Branding */}
          <div className="ptl-field">
            <label className="ptl-label">Portal App Name</label>
            <input
              className="ptl-input"
              value={formData.app_name}
              onChange={(e) => onFieldChange('app_name', e.target.value)}
              placeholder={selectedPortal?.display_name}
            />
          </div>

          <div className="ptl-field">
            <label className="ptl-label">Theme Accent Color</label>
            <input
              className="ptl-input"
              value={formData.theme_color}
              onChange={(e) => onFieldChange('theme_color', e.target.value)}
              placeholder="#4f46e5"
            />
          </div>

          {Object.entries(formData.settings)
            .filter(([key, val]) => typeof val === 'boolean' && !AGENT_SCOPED_SETTING_KEYS.has(key))
            .map(([key, val]) => (
              <label key={key} className="ptl-checkbox-item">
                <input
                  type="checkbox"
                  checked={Boolean(val)}
                  onChange={(e) => onSettingChange(key, e.target.checked)}
                />
                <span>{key.replace(/_/g, ' ')}</span>
              </label>
            ))}

          {selectedPortal && mergeAvailableAgents(selectedPortal).length > 0 && (
            <div className="ptl-field" data-testid="portal-agent-wise-settings">
              <label className="ptl-label">Agent-Wise Settings</label>
              <div className="ptl-agent-list">
                {mergeAvailableAgents(selectedPortal).map((agent) => (
                  <div
                    key={agent.id}
                    className="ptl-agent-card"
                    data-testid={`portal-agent-card-${agent.id}`}
                  >
                    <div className="ptl-agent-name" style={{ marginBottom: '0.5rem' }}>
                      {agent.name}
                    </div>
                    {renderAgentSpecificSettings(agent, formData.settings || {}, onSettingChange)}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
            <button
              type="button"
              className="ptl-btn ptl-btn-danger-outline"
              style={{ flex: 1 }}
              onClick={onOpenResetConfirm}
              disabled={saving}
            >
              Reset
            </button>
            <button
              type="button"
              data-testid="save-portal-settings-btn"
              className="ptl-btn ptl-btn-primary"
              style={{ flex: 2 }}
              onClick={onSaveAndCloseDrawer}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>
      </MobileBottomBanner>

      <ConfirmModal
        isOpen={isResetConfirmOpen}
        title="Reset Portal Settings"
        message={`Restore ${selectedPortal?.display_name || 'this portal'} back to canonical defaults?`}
        confirmText="Reset"
        variant="danger"
        onConfirm={onConfirmReset}
        onCancel={onCloseResetConfirm}
      />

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
