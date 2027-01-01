import type { PortalAgentOption, TenantPortalRecord } from '../../types/portal';

export const CUSTOMER_TAB_OPTIONS = [
  { value: 'chat', label: 'Agent Chat First' },
  { value: 'catalog', label: 'Catalog First' },
  { value: 'tickets', label: 'Support Tickets First' },
];

export const SAMWAD_TAB_OPTIONS = [
  { value: 'chats', label: 'Chats Inbox' },
  { value: 'agents', label: 'AI & Workflow Agents' },
  { value: 'contacts', label: 'Contacts' },
];

export const SAMWAD_FILTER_OPTIONS = [
  { value: 'all', label: 'All Conversations' },
  { value: 'unread', label: 'Unread Only' },
  { value: 'agents', label: 'Agents' },
  { value: 'groups', label: 'Groups' },
];

export const TICKET_REFERENCE_TYPE_OPTIONS = [
  { value: 'subscription', label: 'Subscription Plan' },
  { value: 'order', label: 'Sales Order' },
  { value: 'invoice', label: 'Sales Invoice' },
  { value: 'enquiry', label: 'Sales Enquiry' },
  { value: 'general', label: 'General (No Document)' },
];

export const TICKET_CATEGORY_MODE_OPTIONS = [
  { value: 'all', label: 'All Categories (Default)' },
  { value: 'subscription_only', label: 'Subscription Only' },
];

export const RENEW_BUTTON_MODE_OPTIONS = [
  { value: 'expiring_or_expired', label: 'When Expiring or Expired' },
  { value: 'expired_only', label: 'When Expired Only' },
  { value: 'always', label: 'Always' },
  { value: 'never', label: 'Never' },
];

export const CANONICAL_PORTAL_AGENTS: Record<string, PortalAgentOption[]> = {
  customer: [
    { id: 'agent-ticket', slug: 'ticket', name: 'Support Agent (Create Ticket)', route: '/agent/ticket', description: 'Raise support tickets and chat with help desk' },
    { id: 'agent-sales', slug: 'sales', name: 'Orders', route: '/agent/sales', description: 'Place orders, check quotes and invoices' },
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

export interface AgentToggleSpec {
  key: string;
  label: string;
  defaultValue: boolean;
}

export interface AgentSelectSpec {
  key: string;
  label: string;
  defaultValue: string;
  options: Array<{ value: string; label: string }>;
}

export interface AgentSettingsSpec {
  selects?: AgentSelectSpec[];
  toggles?: AgentToggleSpec[];
}

// Strictly maps only real, wired settings enforced in Customer Portal and Samwad UI.
export const AGENT_SETTINGS_MAP: Record<string, AgentSettingsSpec> = {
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
  'agent-sales': {
    toggles: [{ key: 'allow_place_order', label: 'Allow Placing Orders', defaultValue: true }],
  },
  'agent-catalog': {
    toggles: [
      { key: 'show_catalog', label: 'Show Catalog', defaultValue: true },
      { key: 'show_go_to_cart', label: 'Show Go to Cart Button', defaultValue: true },
    ],
  },
  'agent-customer-subscriptions': {
    selects: [
      {
        key: 'renew_button_mode',
        label: 'Renew Button Visibility',
        defaultValue: 'expiring_or_expired',
        options: RENEW_BUTTON_MODE_OPTIONS,
      },
    ],
    toggles: [
      { key: 'show_buy_license', label: 'Show Buy License Button', defaultValue: true },
    ],
  },
  'agent-system': {
    selects: [
      { key: 'default_workspace_tab', label: 'Default Workspace Tab', defaultValue: 'chats', options: SAMWAD_TAB_OPTIONS },
      { key: 'default_filter_tab', label: 'Default Filter Tab', defaultValue: 'all', options: SAMWAD_FILTER_OPTIONS },
    ],
    toggles: [{ key: 'enable_voice_notes', label: 'Enable Voice Notes', defaultValue: true }],
  },
};

export const AGENT_SCOPED_SETTING_KEYS = new Set([
  'enable_customer_agents',
  ...Object.values(AGENT_SETTINGS_MAP).flatMap((spec) => [
    ...(spec.toggles || []).map((t) => t.key),
    ...(spec.selects || []).map((s) => s.key),
  ]),
]);

export function formatSettingLabel(key: string): string {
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
