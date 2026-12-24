import React, { useState } from 'react';
import { AgentAvatar, ImageUpload, Select } from '@geeksman/core-ui';
import type { NotificationCapabilities, PortalAgentOption, TenantPortalRecord } from '../../types/portal';
import type { PortalFormState } from './PortalManagement.types';
import { getPortalDisplayName } from './PortalLogoAvatar';
import { PortalAuthSettingsSection } from './PortalAuthSettingsSection';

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

const SAMWAD_FILTER_OPTIONS = [
  { value: 'all', label: 'All Conversations' },
  { value: 'unread', label: 'Unread Only' },
  { value: 'agents', label: 'Agents' },
  { value: 'groups', label: 'Groups' },
];

const TICKET_REFERENCE_TYPE_OPTIONS = [
  { value: 'subscription', label: 'Subscription Plan' },
  { value: 'order', label: 'Sales Order' },
  { value: 'invoice', label: 'Sales Invoice' },
  { value: 'enquiry', label: 'Sales Enquiry' },
  { value: 'general', label: 'General (No Document)' },
];

const TICKET_CATEGORY_MODE_OPTIONS = [
  { value: 'all', label: 'All Categories (Default)' },
  { value: 'subscription_only', label: 'Subscription Only' },
];

const CANONICAL_PORTAL_AGENTS: Record<string, PortalAgentOption[]> = {
  customer: [
    { id: 'agent-ticket', slug: 'ticket', name: 'Support Agent (Create Ticket)', route: '/agent/ticket', description: 'Raise support tickets and chat with help desk' },
    { id: 'agent-sales', slug: 'sales', name: 'Sales & Orders Agent', route: '/agent/sales', description: 'Place orders, check quotes and invoices' },
    { id: 'agent-catalog', slug: 'catalog', name: 'Product Catalogue', route: '/catalog', description: 'Browse products and pricing' },
    { id: 'agent-customer-subscriptions', slug: 'my-subscriptions', name: 'My Subscriptions', route: '/agent/my-subscriptions', description: 'View software subscriptions and license keys' },
    { id: 'agent-customer-profile', slug: 'my-businesses', name: 'My Businesses', route: '/agent/my-businesses', description: 'Manage company profiles and GSTIN' },
  ],
  samwad: [
    { id: 'agent-system', slug: 'system', name: 'Samvad Assistant', route: '/agent/system', description: 'System operations, branch switching, and settings' },
    { id: 'agent-stock', slug: 'stock', name: 'Agent Stock', route: '/agent/stock', description: 'Real-time stock ledger and warehouse alerts' },
    { id: 'agent-purchase', slug: 'purchase', name: 'Purchase Assistant', route: '/agent/purchase', description: 'Purchase orders, bills, and stock inwarding' },
    { id: 'agent-support', slug: 'support', name: 'Support Agent', route: '/agent/support', description: 'Customer support triage and ticket helpdesk' },
    { id: 'agent-subscriptions-manager', slug: 'subscriptions-manager', name: 'Subscriptions Manager', route: '/agent/subscriptions-manager', description: 'Manage customer subscriptions and renewals' },
    { id: 'agent-business-profile-manager', slug: 'business-profile-manager', name: 'Business Profile Manager', route: '/agent/business-profile-manager', description: 'Organisation identity and statutory profiles' },
  ],
};

interface AgentToggleSpec {
  key: string;
  label: string;
  defaultValue: boolean;
}

interface AgentSelectSpec {
  key: string;
  label: string;
  defaultValue: string;
  options: Array<{ value: string; label: string }>;
}

interface AgentSettingsSpec {
  selects?: AgentSelectSpec[];
  toggles?: AgentToggleSpec[];
}

// Strictly maps only real, wired settings enforced in Customer Portal and Samwad UI.
const AGENT_SETTINGS_MAP: Record<string, AgentSettingsSpec> = {
  'agent-ticket': {
    selects: [
      { key: 'default_agent_tab', label: 'Default Customer Agent Tab', defaultValue: 'chat', options: CUSTOMER_TAB_OPTIONS },
      { key: 'default_ticket_reference_type', label: 'Help Desk Default Reference Type', defaultValue: 'subscription', options: TICKET_REFERENCE_TYPE_OPTIONS },
      { key: 'ticket_category_mode', label: 'Support Ticket Category Mode', defaultValue: 'all', options: TICKET_CATEGORY_MODE_OPTIONS },
    ],
    toggles: [
      { key: 'enable_support_tickets', label: 'Enable Support Tickets', defaultValue: true },
      { key: 'hide_query_type_fields', label: 'Hide Query Type & Subtype Fields', defaultValue: false },
      { key: 'auto_select_single_org_sub', label: 'Auto-Select Single Organisation & Subscription', defaultValue: false },
      { key: 'show_caller_info', label: 'Show Contact & Caller Information', defaultValue: true },
      { key: 'use_priority_and_call_type_labels', label: 'Use Priority & Call Type Labels', defaultValue: false },
    ],
  },
  'agent-catalog': {
    toggles: [{ key: 'show_catalog', label: 'Show Catalog', defaultValue: true }],
  },
  'agent-system': {
    selects: [
      { key: 'default_workspace_tab', label: 'Default Workspace Tab', defaultValue: 'chats', options: SAMWAD_TAB_OPTIONS },
      { key: 'default_filter_tab', label: 'Default Filter Tab', defaultValue: 'all', options: SAMWAD_FILTER_OPTIONS },
    ],
    toggles: [{ key: 'enable_voice_notes', label: 'Enable Voice Notes', defaultValue: true }],
  },
};

export const AGENT_SCOPED_SETTING_KEYS = new Set(
  Object.values(AGENT_SETTINGS_MAP).flatMap((spec) => [
    ...(spec.toggles || []).map((t) => t.key),
    ...(spec.selects || []).map((s) => s.key),
  ])
);

function formatSettingLabel(key: string): string {
  return key
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function mergeAvailableAgents(portal: TenantPortalRecord): PortalAgentOption[] {
  const fromBackend = Array.isArray(portal.available_agents) ? portal.available_agents : [];
  const canonical = CANONICAL_PORTAL_AGENTS[portal.portal_code] || [];
  if (canonical.length === 0) return fromBackend;

  const byId = new Map<string, PortalAgentOption>();
  for (const agent of fromBackend) {
    byId.set(agent.id, agent);
  }
  const merged: PortalAgentOption[] = [];
  for (const canon of canonical) {
    const existing = byId.get(canon.id);
    merged.push(
      existing
        ? { ...canon, ...existing, description: existing.description || canon.description }
        : canon
    );
    byId.delete(canon.id);
  }
  for (const extra of byId.values()) {
    merged.push(extra);
  }
  return merged;
}

export interface PortalSettingsSectionsProps {
  selectedPortal: TenantPortalRecord;
  formData: PortalFormState;
  authCapabilities?: NotificationCapabilities | null;
  saving?: boolean;
  onSave?: () => void | Promise<void>;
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
        <div className="ptl-agent-fields-stack">
          {spec.selects.map((sel) => (
            <div key={sel.key} className="ptl-field">
              <label className="ptl-label">{sel.label}</label>
              <div data-testid={`agent-select-${sel.key}`}>
                <Select
                  value={String(settings?.[sel.key] || sel.defaultValue)}
                  onChange={(val) => onSettingChange(sel.key, val)}
                  options={sel.options}
                />
              </div>
            </div>
          ))}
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
  idPrefix = 'ptl-page',
  showAppNameInput = true,
  onFieldChange,
  onSettingChange,
  onToggleVisibleAgent,
}) => {
  const [editingCommon, setEditingCommon] = useState(false);
  const [editingAgents, setEditingAgents] = useState(false);
  const canEditPerCard = Boolean(onSave);
  const settings = formData.settings || {};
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
          </div>

          <fieldset className="ptl-card-fieldset" disabled={canEditPerCard && !editingAgents}>
          <div className="ptl-agent-list">
            {availableAgents.map((agent) => {
              const isVisible = formData.visible_agents.includes(agent.id);
              return (
                <div
                  key={agent.id}
                  className="ptl-agent-card"
                  data-testid={`portal-agent-card-${agent.id}`}
                >
                  <div className="ptl-agent-card-head">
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
                </div>
              );
            })}
          </div>
          </fieldset>

          {canEditPerCard && (
            <div className="ptl-card-footer">
              {!editingAgents ? (
                <button
                  type="button"
                  className="ptl-btn ptl-btn-secondary"
                  data-testid="edit-agents-card-btn"
                  onClick={() => setEditingAgents(true)}
                >
                  Edit
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="ptl-btn ptl-btn-secondary"
                    disabled={saving}
                    onClick={() => setEditingAgents(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="ptl-btn ptl-btn-primary"
                    data-testid="save-agents-card-btn"
                    disabled={saving}
                    onClick={async () => {
                      await Promise.resolve(onSave?.());
                      setEditingAgents(false);
                    }}
                  >
                    {saving ? 'Saving...' : 'Save'}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
};
