import React, { useState } from 'react';
import { AgentAvatar, EditIcon, ImageUpload } from '@geeksman/core-ui';
import type { NotificationCapabilities, PortalAgentOption, TenantPortalRecord } from '../../types/portal';
import type { PortalFormState } from './PortalManagement.types';
import { getPortalDisplayName } from './PortalLogoAvatar';
import { PortalAuthSettingsSection } from './PortalAuthSettingsSection';
import { PortalDistributionSettingsSection } from './PortalDistributionSettingsSection';
import {
  AGENT_SETTINGS_MAP,
  AGENT_SCOPED_SETTING_KEYS,
  formatSettingLabel,
  mergeAvailableAgents,
} from './PortalAgentSettingsSpec';

export { AGENT_SCOPED_SETTING_KEYS, formatSettingLabel, mergeAvailableAgents };

export interface PortalSettingsSectionsProps {
  selectedPortal: TenantPortalRecord;
  formData: PortalFormState;
  authCapabilities?: NotificationCapabilities | null;
  saving?: boolean;
  onSave?: () => void | Promise<void>;
  onToggleCustomerAgents?: (enabled: boolean) => void | Promise<void>;
  idPrefix?: string;
  showAppNameInput?: boolean;
  onFieldChange: <K extends keyof PortalFormState>(field: K, value: PortalFormState[K]) => void;
  onSettingChange: (key: string, value: any) => void;
  onToggleVisibleAgent: (agentId: string) => void;
}

export const renderAgentSpecificSettings = (
  agent: PortalAgentOption,
  settings: Record<string, any>,
  onSettingChange: (key: string, value: any) => void
) => {
  const spec = AGENT_SETTINGS_MAP[agent.id];
  if (!spec) {
    return (
      <div className="ptl-agent-controls">
        <div className="ptl-agent-visibility-hint">
          Visibility toggle controls whether this agent appears in the portal hub and sidebar.
        </div>
      </div>
    );
  }

  return (
    <div className="ptl-agent-controls">
      {spec.selects && spec.selects.length > 0 && (
        <div
          className="ptl-agent-fields-stack"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.45rem',
          }}
        >
          {spec.selects.map((sel) => {
            const currentVal = String(settings?.[sel.key] || sel.defaultValue);
            return (
              <div
                key={sel.key}
                className="ptl-chat-setting-row"
              >
                <label className="ptl-chat-setting-label" title={sel.label}>
                  {sel.label}
                </label>
                <div
                  className="ptl-chat-chips"
                  data-testid={`agent-select-${sel.key}`}
                  role="radiogroup"
                  aria-label={sel.label}
                >
                  {sel.options.map((opt) => {
                    const isSelected = currentVal === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        className={`ptl-chat-chip ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => onSettingChange(sel.key, opt.value)}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {spec.toggles && spec.toggles.length > 0 && (
        <div
          className="ptl-agent-toggles-stack"
          style={{ marginTop: spec.selects && spec.selects.length > 0 ? '0.75rem' : 0 }}
        >
          {spec.toggles.map((tog) => (
            <label key={tog.key} className="ptl-checkbox-item">
              <input
                type="checkbox"
                data-testid={`agent-toggle-${tog.key}`}
                checked={settings?.[tog.key] !== undefined ? Boolean(settings[tog.key]) : tog.defaultValue}
                onChange={(e) => onSettingChange(tog.key, e.target.checked)}
              />
              <span>{tog.label}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
};

export const PortalSettingsSections: React.FC<PortalSettingsSectionsProps> = ({
  selectedPortal,
  formData,
  authCapabilities,
  saving = false,
  onSave,
  onToggleCustomerAgents,
  idPrefix = 'ptl-page',
  showAppNameInput = true,
  onFieldChange,
  onSettingChange,
  onToggleVisibleAgent,
}) => {
  const [editingCommon, setEditingCommon] = useState(false);
  const [editingAgentIds, setEditingAgentIds] = useState<Record<string, boolean>>({});
  const [savingAgentId, setSavingAgentId] = useState<string | null>(null);
  const canEditPerCard = Boolean(onSave);
  const settings = formData.settings || {};
  const customerAgentsEnabled =
    settings.enable_customer_agents !== undefined
      ? Boolean(settings.enable_customer_agents)
      : true;
  const commonBooleanEntries = Object.entries(settings).filter(
    ([key, val]) => typeof val === 'boolean' && !AGENT_SCOPED_SETTING_KEYS.has(key)
  );
  const availableAgents = mergeAvailableAgents(selectedPortal);

  return (
    <>
      {/* Common Portal Settings */}
      <div className="ptl-card" data-testid="portal-common-settings">
        <div className="ptl-card-head">
          <div>
            <h3 className="ptl-card-title">Common Portal Settings</h3>
            <p className="ptl-card-sub">
              Branding, theme color, logo, and registration options.
            </p>
          </div>
          {canEditPerCard && (
            <div className="ptl-card-actions">
              {!editingCommon ? (
                <button
                  type="button"
                  className="ptl-btn ptl-btn-secondary ptl-btn-sm"
                  data-testid="edit-common-card-btn"
                  onClick={() => setEditingCommon(true)}
                >
                  Edit
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="ptl-btn ptl-btn-secondary ptl-btn-sm"
                    disabled={saving}
                    onClick={() => setEditingCommon(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="ptl-btn ptl-btn-primary ptl-btn-sm"
                    data-testid="save-common-card-btn"
                    disabled={saving}
                    onClick={async () => {
                      await Promise.resolve(onSave?.());
                      setEditingCommon(false);
                    }}
                  >
                    {saving ? 'Saving...' : 'Save'}
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        <fieldset className="ptl-card-fieldset" disabled={canEditPerCard && !editingCommon}>
        <div className="ptl-field-grid">
          {showAppNameInput && (
            <div className="ptl-field">
              <label className="ptl-label" htmlFor={`${idPrefix}-app-name-input`}>
                Portal App Name
              </label>
              <input
                id={`${idPrefix}-app-name-input`}
                className="ptl-input"
                value={formData.app_name}
                onChange={(e) => onFieldChange('app_name', e.target.value)}
                placeholder={getPortalDisplayName(selectedPortal)}
              />
            </div>
          )}

          <div className="ptl-field">
            <label className="ptl-label" htmlFor={`${idPrefix}-theme-color-input`}>
              Theme Accent Color
            </label>
            <input
              id={`${idPrefix}-theme-color-input`}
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
              onChange={(urls) =>
                onFieldChange('logo_url', Array.isArray(urls) && urls.length > 0 ? urls[0] : '')
              }
              maxFiles={1}
            />
          </div>
        </div>

        {commonBooleanEntries.length > 0 && (
          <div className="ptl-checkbox-grid" style={{ marginTop: '0.75rem' }}>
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
        </fieldset>
      </div>

      {/* Authentication & OTP Settings */}
      <PortalAuthSettingsSection
        settings={formData.settings}
        authCapabilities={authCapabilities}
        saving={saving}
        onSave={onSave}
        onSettingChange={onSettingChange}
      />

      {/* App Distribution, Web URL & Store Links */}
      <PortalDistributionSettingsSection
        portalCode={selectedPortal.portal_code}
        tenantCode={selectedPortal.tenant_code}
        settings={formData.settings}
        saving={saving}
        onSave={onSave}
        onSettingChange={onSettingChange}
      />

      {/* Agent-Wise Settings Cards */}
      {availableAgents.length > 0 && (
        <div className="ptl-card ptl-card-full" data-testid="portal-agent-wise-settings">
          <div className="ptl-card-head">
            <div>
              <h3 className="ptl-card-title">Agent-Wise Settings</h3>
              <p className="ptl-card-sub">
                Configure agent visibility and active operational settings per agent card. Leave visibility toggles unchecked to show all agents by default.
              </p>
            </div>
            {selectedPortal.portal_code === 'customer' && (
              <div className="ptl-card-actions">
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
              </div>
            )}
          </div>

          {selectedPortal.portal_code === 'customer' && !customerAgentsEnabled && (
            <div className="ptl-agent-disabled-banner" data-testid="customer-agents-off-banner">
              All customer agents are currently turned OFF in the Customer Portal. Toggle Customer Agents ON above to re-enable them.
            </div>
          )}

          <div
            className={`ptl-agent-list ${
              selectedPortal.portal_code === 'customer' && !customerAgentsEnabled ? 'is-disabled' : ''
            }`}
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
                  <div className="ptl-agent-card-top">
                    <div className="ptl-agent-identity">
                      <div data-testid={`agent-avatar-${agent.id}`}>
                        <AgentAvatar
                          icon={agent.id}
                          bg="#FFFFFF"
                          size={44}
                          isVerified={true}
                        />
                      </div>
                      <div className="ptl-agent-meta">
                        <div className="ptl-agent-title-row">
                          <span className="ptl-agent-name">{agent.name}</span>
                          <span className="ptl-agent-route-pill">{agent.route}</span>
                        </div>
                        {agent.description && (
                          <div className="ptl-agent-desc">{agent.description}</div>
                        )}
                      </div>
                    </div>

                    {canEditPerCard && (
                      <div className="ptl-agent-card-actions">
                        {!isEditingAgent ? (
                          <button
                            type="button"
                            className="ptl-btn ptl-btn-secondary ptl-btn-sm"
                            data-testid={`edit-agent-card-btn-${agent.id}`}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                            onClick={() =>
                              setEditingAgentIds((prev) => ({ ...prev, [agent.id]: true }))
                            }
                          >
                            <EditIcon size={14} />
                            <span>Edit</span>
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
                              onClick={async () => {
                                setSavingAgentId(agent.id);
                                try {
                                  await Promise.resolve(onSave?.());
                                  setEditingAgentIds((prev) => ({ ...prev, [agent.id]: false }));
                                } finally {
                                  setSavingAgentId(null);
                                }
                              }}
                            >
                              {isSavingThisAgent ? 'Saving...' : 'Save'}
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  <fieldset
                    className="ptl-card-fieldset"
                    disabled={canEditPerCard && !isEditingAgent}
                  >
                    <div className="ptl-agent-card-head">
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
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
};
