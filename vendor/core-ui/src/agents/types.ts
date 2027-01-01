import React from 'react';

export interface AgentContext {
  agentId: string;
  tenantCode: string;
  businessCode?: string;
  userEmail: string;
  currentUserId: string;
  userName?: string;
  customerId?: string;
  customerName?: string;
  navigate: (path: string) => void;
  showToast: (msg: string, type?: 'info' | 'success' | 'error') => void;
  activeLocationId?: string;
  setActiveLocationId?: (id: string) => void;
  openDrawer?: (drawerId: string, payload?: any) => void;
}

export interface AgentMessage {
  id: string;
  sender_type: 'user' | 'agent';
  sender_name: string;
  body: string;
  created_at: string;
  card?: {
    type: string;
    data: any;
  };
}

export interface AgentQuickPrompt {
  id: string;
  label: string;
  prompt: string;
  icon?: React.ReactNode;
  autoSend?: boolean;
  isVisible?: (context?: AgentContext) => boolean;
}

export interface AgentAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  action: (context: AgentContext) => void | Promise<void>;
  variant?: 'default' | 'danger' | 'primary';
  isVisible?: (context?: AgentContext) => boolean;
}

export interface AgentTabProps {
  agent?: AgentConfig;
  context?: AgentContext;
  onNavigateToTab?: (tabId: string) => void;
  onBack?: () => void;
  onToggleSidebar?: () => void;
  isSidebarCollapsed?: boolean;
}

export type AgentType = 'assistant' | 'triage' | 'workspace';
export type AgentApplication = 'samwad' | 'customer' | 'staff' | 'all';

export interface AgentTab {
  id: string;
  label: string;
  icon?: React.ReactNode;
  component: React.ComponentType<AgentTabProps>;
  badge?: string | number;
  badgeCount?: number;
  /**
   * Screen-level layout override for mobile bottom navigation bar.
   * When defined, overrides agent.showBottomNav and agent.type defaults.
   */
  showBottomNav?: boolean;
}

export interface AgentBadgeMetrics {
  unreadCount?: number; // Unread customer messages requiring attention (green pill)
  openCount?: number;   // Open queue / triage items requiring staff action (amber pill)
  badgeLabel?: string;  // Optional custom text pill (e.g., '12 Open')
}

export interface AgentConfig {
  id: string; // e.g., 'agent-sales', 'agent-ticket', 'agent-subscription'
  slug: string; // e.g., 'sales', 'ticket', 'subscription'
  name: string; // e.g., 'Sales & Orders Agent'
  description: string;
  subtitle?: string; // e.g., '24/7 Ordering & Dispatches'
  avatarIcon?: React.ReactNode;
  avatarBg?: string; // e.g., '#dcfce7'
  isVerified: boolean; // Renders official VerifiedBlueTick badge
  isPinned: boolean; // Pinned in verified agent rows
  searchPlaceholder?: string;
  /**
   * Layout customization flags
   */
  hideHeader?: boolean;
  hideParticipants?: boolean;
  hideSettings?: boolean;
  /**
   * Target applications where this agent is surfaced:
   * - 'samwad': Samwad operations messenger & assistant hub
   * - 'customer': ERP Customer self-service portal
   * - 'staff': ERP Staff desktop and progressive web app
   * - 'all': Surfaced across all Geeksman applications
   */
  applications?: AgentApplication[];
  /**
   * Categorization and search tags (e.g. ['samwad', 'customer', 'stock', 'support', 'crm'])
   */
  tags?: string[];
  /**
   * Self-configured badge metrics provider.
   * Enables agents to dynamically compute and supply their own queue counts,
   * unread messages, or status pills without shell application hardcoding.
   */
  getBadges?: (context?: AgentContext) => Promise<AgentBadgeMetrics> | AgentBadgeMetrics;
  badgeMetrics?: AgentBadgeMetrics;
  /**
   * Agent Archetype defining layout defaults:
   * - 'assistant': Conversational copilot, showBottomNav defaults to false.
   * - 'triage': Queue list hub, showBottomNav defaults to true.
   * - 'workspace': Multi-tab workbench.
   */
  type?: AgentType;
  /**
   * Agent-level layout default for mobile.
   * Overridden by activeTab.showBottomNav if specified.
   */
  showBottomNav?: boolean;
  tabs?: AgentTab[];
  quickPrompts?: AgentQuickPrompt[];
  headerActions?: AgentAction[];
  initialMessages?: (context: AgentContext) => AgentMessage[];
  onUserMessage?: (text: string, context: AgentContext) => Promise<AgentMessage[] | AgentMessage>;
  renderCard?: (
    card: { type: string; data: any },
    context: AgentContext,
    onSend?: (text: string) => void
  ) => React.ReactNode;
  // Pluggable conversational component
  component?: React.ComponentType<{
    agent: AgentConfig;
    context: AgentContext;
    onBack?: () => void;
  }>;
}

/**
 * Resolves whether the mobile bottom navigation bar should be visible for an agent
 * based on the active tab, agent-level configuration, and agent archetype.
 */
export function resolveAgentBottomNav(agent?: AgentConfig | null, activeTabId?: string): boolean {
  if (!agent) return false;
  const activeTab = agent.tabs?.find((t) => t.id === activeTabId) || agent.tabs?.[0];
  if (activeTab?.showBottomNav !== undefined) {
    return activeTab.showBottomNav;
  }
  if (agent.showBottomNav !== undefined) {
    return agent.showBottomNav;
  }
  return agent.type === 'triage';
}

// Backward-compatibility aliases
export type SamwadAgentType = AgentType;
export type SamwadAgent = AgentConfig;
export type SamwadAgentContext = AgentContext;
export type SamwadAgentQuickPrompt = AgentQuickPrompt;
export type SamwadAgentAction = AgentAction;
export type SamwadAgentTab = AgentTab;
export type SamwadAgentTabProps = AgentTabProps;

