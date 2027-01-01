import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { AgentAvatar } from '@geeksman/core-ui';
import type { PortalLandingMode, TenantPortalRecord } from '../../types/portal';
import type { PortalFormState } from './PortalManagement.types';
import { PortalLogoAvatar, getPortalDisplayName } from './PortalLogoAvatar';
import {
  AGENT_SCOPED_SETTING_KEYS,
  formatSettingLabel,
  mergeAvailableAgents,
  renderAgentSpecificSettings,
} from './PortalSettingsSections';

const LANDING_MODE_OPTIONS: Array<{ value: PortalLandingMode; label: string }> = [
  { value: 'AGENT', label: 'Direct Agent UI' },
  { value: 'DASHBOARD', label: 'App Dashboard' },
  { value: 'CUSTOM_ROUTE', label: 'Custom Route Path' },
];

export interface PortalMobileChatEditorProps {
  selectedPortal: TenantPortalRecord;
  formData: PortalFormState;
  saving: boolean;
  onClose: () => void;
  onFieldChange: <K extends keyof PortalFormState>(field: K, value: PortalFormState[K]) => void;
  onSettingChange: (key: string, value: unknown) => void;
  onToggleVisibleAgent: (agentId: string) => void;
  onToggleCustomerAgents?: (enabled: boolean) => void | Promise<void>;
  onSave: () => void | Promise<void>;
  onSaveAndClose: () => void;
  onOpenResetConfirm: () => void;
}

export const PortalMobileChatEditor: React.FC<PortalMobileChatEditorProps> = ({
  selectedPortal,
  formData,
  saving,
  onClose,
  onFieldChange,
  onSettingChange,
  onToggleVisibleAgent,
  onToggleCustomerAgents,
  onSave,
  onSaveAndClose,
  onOpenResetConfirm,
}) => {
  const [editingAgentIds, setEditingAgentIds] = useState<Record<string, boolean>>({});
  const [savingAgentId, setSavingAgentId] = useState<string | null>(null);

  const availableAgents = mergeAvailableAgents(selectedPortal);
  const routeOptions = selectedPortal.available_routes || [];
  const settings = formData.settings || {};
  const customerAgentsEnabled =
    settings.enable_customer_agents !== undefined
      ? Boolean(settings.enable_customer_agents)
      : true;

  const commonBooleanEntries = Object.entries(settings).filter(
    ([key, val]) => typeof val === 'boolean' && !AGENT_SCOPED_SETTING_KEYS.has(key)
  );

  const handleSaveAgentCard = (agentId: string) => {
    setSavingAgentId(agentId);
    Promise.resolve(onSave())
      .then(() => {
        setEditingAgentIds((prev) => ({ ...prev, [agentId]: false }));
      })
      .finally(() => {
        setSavingAgentId(null);
      });
  };

  return (
    <div className="ptl-mobile-chat-shell" data-testid="ptl-mobile-chat-editor">
      <div className="ptl-mobile-chat-header">
        <div className="ptl-mobile-chat-header-left">
          <button
            type="button"
            className="ptl-mobile-chat-back"
            aria-label="Back to Apps"
            onClick={onClose}
          >
            <ArrowLeft size={20} />
          </button>
          <PortalLogoAvatar
            portalCode={selectedPortal.portal_code}
            logoUrl={selectedPortal.logo_url}
            displayName={getPortalDisplayName(selectedPortal)}
            size={28}
            imgClassName="ptl-portal-card-logo"
          />
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: '0.95rem',
                fontWeight: 700,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {getPortalDisplayName(selectedPortal)}
            </div>
            <div style={{ fontSize: '0.7rem', opacity: 0.85 }}>
              Chat-format settings • Tap options &amp; save
            </div>
          </div>
        </div>

        <button
          type="button"
          data-testid="save-portal-settings-btn-top"
          className="ptl-btn ptl-btn-primary ptl-btn-sm ptl-mobile-chat-save-top"
          onClick={() => void Promise.resolve(onSave())}
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>

      <div className="ptl-mobile-chat-stream">
        {/* Bubble 1: Status & Landing Experience (No Dropdowns) */}
        <div className="ptl-mobile-chat-bubble">
          <div className="ptl-mobile-chat-bubble-head">
            <span className="ptl-mobile-chat-bubble-title">App Status &amp; Landing</span>
            <label className="ptl-toggle-pill" style={{ padding: '0.2rem 0.55rem' }}>
              <input
                type="checkbox"
                checked={formData.is_enabled}
                onChange={(e) => onFieldChange('is_enabled', e.target.checked)}
              />
              <span>{formData.is_enabled ? 'Active' : 'Paused'}</span>
            </label>
          </div>

          <div className="ptl-chat-setting-row">
            <span className="ptl-chat-setting-label">Landing Mode</span>
            <div className="ptl-chat-chips" role="radiogroup" aria-label="Landing Mode">
              {LANDING_MODE_OPTIONS.map((opt) => {
                const isSelected = formData.landing_mode === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`ptl-chat-chip ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => {
                      onFieldChange('landing_mode', opt.value);
                      if (opt.value === 'AGENT') {
                        const first = selectedPortal.available_agents?.[0];
                        if (first) {
                          onFieldChange('default_agent_id', first.id);
                          onFieldChange('default_route', first.route);
                        }
                      } else if (
                        opt.value === 'DASHBOARD' &&
                        selectedPortal.available_routes?.[0]?.route
                      ) {
                        onFieldChange('default_route', selectedPortal.available_routes[0].route);
                      }
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {formData.landing_mode === 'AGENT' && availableAgents.length > 0 && (
            <div className="ptl-chat-setting-row">
              <span className="ptl-chat-setting-label">Default Support / Workflow Agent</span>
              <div className="ptl-chat-chips">
                {availableAgents.map((a) => {
                  const isSelected = formData.default_agent_id === a.id;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      className={`ptl-chat-chip ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => {
                        onFieldChange('default_agent_id', a.id);
                        if (a.route) onFieldChange('default_route', a.route);
                      }}
                    >
                      {a.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {routeOptions.length > 0 && (
            <div className="ptl-chat-setting-row">
              <span className="ptl-chat-setting-label">Quick Route Preset</span>
              <div className="ptl-chat-chips">
                {routeOptions.map((r) => {
                  const isSelected = formData.default_route === r.route;
                  return (
                    <button
                      key={r.route}
                      type="button"
                      className={`ptl-chat-chip ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => onFieldChange('default_route', r.route)}
                    >
                      {r.label}
                    </button>
                  );
                })}
              </div>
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
        </div>

        {/* Bubble 2: Branding & General Options */}
        <div className="ptl-mobile-chat-bubble">
          <div className="ptl-mobile-chat-bubble-head">
            <span className="ptl-mobile-chat-bubble-title">Branding &amp; Access</span>
          </div>

          <div className="ptl-field">
            <label className="ptl-label">App Display Name</label>
            <input
              className="ptl-input"
              value={formData.app_name}
              onChange={(e) => onFieldChange('app_name', e.target.value)}
              placeholder={selectedPortal.display_name}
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

          {commonBooleanEntries.length > 0 && (
            <div className="ptl-checkbox-grid">
              {commonBooleanEntries.map(([key, val]) => (
                <label key={key} className="ptl-checkbox-item">
                  <input
                    type="checkbox"
                    checked={Boolean(val)}
                    onChange={(e) => onSettingChange(key, e.target.checked)}
                  />
                  <span>{formatSettingLabel(key)}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Bubble 3: Customer Agents Master Toggle & Independent Agent Chat Cards */}
        {availableAgents.length > 0 && (
          <div
            className="ptl-mobile-chat-bubble"
            data-testid="portal-agent-wise-settings"
          >
            <div className="ptl-mobile-chat-bubble-head" style={{ flexWrap: 'wrap' }}>
              <span className="ptl-mobile-chat-bubble-title">Agent-Wise Settings</span>
              {selectedPortal.portal_code === 'customer' && (
                <button
                  type="button"
                  role="switch"
                  aria-checked={customerAgentsEnabled}
                  data-testid="toggle-customer-agents-btn"
                  disabled={saving}
                  className={`ptl-master-toggle-btn ${customerAgentsEnabled ? 'is-on' : 'is-off'}`}
                  onClick={() => {
                    const next = !customerAgentsEnabled;
                    if (onToggleCustomerAgents) {
                      void onToggleCustomerAgents(next);
                    } else {
                      onSettingChange('enable_customer_agents', next);
                    }
                  }}
                >
                  <span className="ptl-master-toggle-track">
                    <span className="ptl-master-toggle-thumb" />
                  </span>
                  <span className="ptl-master-toggle-label">
                    Customer Agents: {customerAgentsEnabled ? 'ON' : 'OFF'}
                  </span>
                </button>
              )}
            </div>

            {selectedPortal.portal_code === 'customer' && !customerAgentsEnabled && (
              <div className="ptl-agent-disabled-banner" data-testid="customer-agents-off-banner">
                All customer agents are currently turned OFF in the Customer Portal.
              </div>
            )}

            <div
              className={`ptl-agent-list ${
                selectedPortal.portal_code === 'customer' && !customerAgentsEnabled
                  ? 'is-disabled'
                  : ''
              }`}
              style={{ gridTemplateColumns: '1fr' }}
            >
              {availableAgents.map((agent) => {
                const isVisible = formData.visible_agents.includes(agent.id);
                const isEditingAgent = Boolean(editingAgentIds[agent.id]);
                const isSavingThisAgent = saving && savingAgentId === agent.id;

                return (
                  <div
                    key={agent.id}
                    className="ptl-agent-card"
                    data-testid={`portal-agent-card-${agent.id}`}
                  >
                    <fieldset className="ptl-card-fieldset" disabled={!isEditingAgent}>
                      <div className="ptl-agent-card-head">
                        <div className="ptl-agent-identity">
                          <AgentAvatar icon={agent.id} bg="#FFFFFF" size={36} isVerified={true} />
                          <div className="ptl-agent-meta">
                            <div className="ptl-agent-title-row">
                              <span className="ptl-agent-name">{agent.name}</span>
                            </div>
                            <span className="ptl-agent-route-pill" style={{ alignSelf: 'flex-start' }}>
                              {agent.route}
                            </span>
                          </div>
                        </div>
                        <label className="ptl-toggle-pill">
                          <input
                            type="checkbox"
                            checked={isVisible}
                            onChange={() => onToggleVisibleAgent(agent.id)}
                          />
                          <span>{isVisible ? 'Visible' : 'Default'}</span>
                        </label>
                      </div>

                      {renderAgentSpecificSettings(agent, settings, onSettingChange)}
                    </fieldset>

                    <div className="ptl-agent-card-footer">
                      {!isEditingAgent ? (
                        <button
                          type="button"
                          className="ptl-btn ptl-btn-secondary ptl-btn-sm"
                          data-testid={`edit-agent-card-btn-${agent.id}`}
                          onClick={() =>
                            setEditingAgentIds((prev) => ({ ...prev, [agent.id]: true }))
                          }
                        >
                          Edit
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="ptl-btn ptl-btn-secondary ptl-btn-sm"
                            data-testid={`cancel-agent-card-btn-${agent.id}`}
                            disabled={saving}
                            onClick={() =>
                              setEditingAgentIds((prev) => ({ ...prev, [agent.id]: false }))
                            }
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="ptl-btn ptl-btn-primary ptl-btn-sm"
                            data-testid={`save-agent-card-btn-${agent.id}`}
                            disabled={saving}
                            onClick={() => handleSaveAgentCard(agent.id)}
                          >
                            {isSavingThisAgent ? 'Saving...' : 'Save'}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Bottom Action Bar — Save is always visible */}
      <div className="ptl-mobile-chat-footer">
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
          onClick={onSaveAndClose}
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
};
