import React from 'react';

export interface SamwadAgentContext {
  agentId: string;
  tenantCode: string;
  businessCode?: string;
  userEmail: string;
  currentUserId: string;
  userName?: string;
  navigate: (path: string) => void;
  showToast: (msg: string, type?: 'info' | 'success' | 'error') => void;
  activeLocationId?: string;
  setActiveLocationId?: (id: string) => void;
  openDrawer?: (drawerId: string, payload?: any) => void;
}

export interface SamwadAgentTabProps {
  agent: SamwadAgent;
  context: SamwadAgentContext;
  messages?: any[];
  isLoading?: boolean;
  onNavigateToTab: (tabId: string) => void;
  onPostMessage?: (content: string, metadata?: any) => Promise<void>;
  onRetryMessage?: (msgId: string) => Promise<void> | void;
  onRefreshMessages?: () => Promise<void> | void;
  onLoadOlderMessages?: () => Promise<void>;
  hasOlderMessages?: boolean;
  loadingOlderMessages?: boolean;
  isMobile?: boolean;
  onBack?: () => void;
  onToggleSidebar?: () => void;
  isSidebarCollapsed?: boolean;
  agentHeader?: React.ReactNode;
}

export type SamwadAgentType = 'assistant' | 'triage' | 'workspace';

export interface SamwadAgentTab {
  id: string; // e.g., 'chat', 'stock_ledger'
  label: string; // e.g., 'CHAT', 'STOCK & LEDGER'
  icon?: React.ReactNode;
  component: React.ComponentType<SamwadAgentTabProps>;
  badgeCount?: number;
  /**
   * Screen-level layout override for mobile bottom navigation bar.
   * When defined, overrides agent.showBottomNav and agent.type defaults.
   */
  showBottomNav?: boolean;
}

export interface SamwadAgentAction {
  id: string;
  label: string | (() => string);
  icon?: React.ReactNode | (() => React.ReactNode);
  action: (context: SamwadAgentContext) => void | Promise<void>;
  variant?: 'default' | 'danger' | 'primary';
  menuOnly?: boolean;
}

export interface SamwadAgentQuickPrompt {
  id: string;
  label: string;
  prompt: string;
  icon?: React.ReactNode;
  autoSend?: boolean;
}

export interface SamwadAgent {
  id: string; // e.g., 'agent-stock'
  slug: string; // e.g., 'stock'
  name: string; // e.g., 'Agent Stock'
  description: string;
  subtitle?: string; // e.g., 'Live Stock & Ledger Assistant'
  avatarIcon?: React.ReactNode; // Minimalist Apple HIG translucent squircle with stock glyph
  avatarBg?: string; // e.g., 'rgba(0, 122, 255, 0.12)'
  isVerified: boolean; // Renders official VerifiedBlueTick badge
  isPinned: boolean; // Pinned to top of conversation feed
  searchTriggerKeyword?: string; // e.g., 'stock'
  searchPlaceholder?: string; // e.g., 'Ask Stock Agent or Search...'

  /**
   * Agent Archetype defining layout defaults:
   * - 'assistant': Conversational copilot, showBottomNav defaults to false.
   * - 'triage': Queue list hub, showBottomNav defaults to true.
   * - 'workspace': Multi-tab workbench.
   */
  type?: SamwadAgentType;

  /**
   * Layout customization flags
   */
  hideHeader?: boolean;
  hideParticipants?: boolean;
  hideSettings?: boolean;

  /**
   * Optional custom Agent-Specific Settings Component or Open Handler.
   * Disentangles agent-level settings from global Samwad App Display & Branch settings.
   */
  settingsComponent?: React.ComponentType<{ context: SamwadAgentContext; onClose: () => void }>;
  onOpenSettings?: (context: SamwadAgentContext) => void;

  /**
   * Agent-level layout default for mobile.
   * Overridden by activeTab.showBottomNav if specified.
   */
  showBottomNav?: boolean;

  /**
   * Target applications where this agent is surfaced ('samwad' | 'customer' | 'staff' | 'all')
   */
  applications?: ('samwad' | 'customer' | 'staff' | 'all')[];

  /**
   * Categorization and search tags (e.g. ['samwad', 'stock', 'operations'])
   */
  tags?: string[];

  // Dynamic Tabs inside the Room
  tabs: SamwadAgentTab[];

  // Header Actions (3-dot overflow menu or action sheet)
  headerActions?: SamwadAgentAction[];

  // Interactive Quick Action Chips in Chat Tab
  quickPrompts?: SamwadAgentQuickPrompt[];

  // Custom Message Card Renderer
  customMessageCardRenderer?: (
    msg: any,
    helpers: { onNavigateToLedger?: (voucherNo: string) => void }
  ) => React.ReactNode | null;

  // Custom Open Handler (optional override)
  onOpen?: (navigate: (path: string) => void) => void;

  // Dynamic self-configured badge metrics provider
  getBadges?: (context?: SamwadAgentContext) => Promise<{ unreadCount?: number; openCount?: number; badgeLabel?: string } | undefined> | { unreadCount?: number; openCount?: number; badgeLabel?: string } | undefined;
  badgeMetrics?: { unreadCount?: number; openCount?: number; badgeLabel?: string };
}

/**
 * Resolves whether the mobile bottom navigation bar should be visible for an agent
 * based on the active tab, agent-level configuration, and agent archetype.
 */
export function resolveAgentBottomNav(agent?: SamwadAgent | null, activeTabId?: string): boolean {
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

