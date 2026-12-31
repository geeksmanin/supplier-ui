import React, { useState, useEffect, useMemo } from 'react';
import {
  getAllAgents as getCoreAgents,
  getAgent as getCoreAgent,
  registerAgent as registerCoreAgent,
  isAgentForApp,
  getCurrentUser,
} from '@geeksman/core-ui';
import { SamwadAgent } from './types';

// Module-level singleton agent map
const agentsMap = new Map<string, SamwadAgent>();
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch (err) {
      console.error('[SamwadAgentRegistry] Listener error:', err);
    }
  });
}

/**
 * Returns the list of enabled agent IDs/slugs for a given workspace/tenant.
 * For tenant 'a3pl', defaults strictly to ['stock', 'agent-stock'] (Issue #297).
 * For other workspaces, defaults to all canonical operations assistants.
 */
export function getVisibleAgentIds(tenantCode?: string): string[] {
  let tCode = (tenantCode || '').toLowerCase();
  if (!tCode && typeof window !== 'undefined') {
    try {
      const storedWorkspace =
        localStorage.getItem('tenant_code') ||
        localStorage.getItem('workspace_code');
      const user = getCurrentUser();
      tCode = (storedWorkspace || user?.tenantCode || '').toLowerCase();
    } catch {
      // fallback
    }
  }

  const storageKey = `samwad_visible_agents_${tCode || 'default'}`;
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // fallback
    }
  }

  // Tenant-aware default policy:
  // For 'a3pl' (Ajit Pharma 3PL), default to System Agent & Agent Stock (Issue #297, #138)
  if (tCode === 'a3pl') {
    return ['system', 'agent-system', 'stock', 'agent-stock', 'task', 'agent-task'];
  }

  // All other tenants default to all canonical operations assistants
  // staff- namespaced aliases are explicitly included to handle sidebar navigation
  // which passes ag.id (e.g. 'agent-staff-subscriptions-manager') to the router (Issue #135)
  return [
    'system',
    'agent-system',
    'stock',
    'agent-stock',
    'task',
    'agent-task',
    'purchase',
    'agent-purchase',
    'purchase-order',
    'purchase-invoice',
    'support',
    'agent-support',
    'subscriptions-manager',
    'agent-subscriptions-manager',
    'staff-subscriptions-manager',
    'agent-staff-subscriptions-manager',
    'business-profile-manager',
    'agent-business-profile-manager',
    'staff-business-profile-manager',
    'agent-staff-business-profile-manager',
  ];
}

/**
 * Persists the enabled agent IDs/slugs for the given workspace/tenant in localStorage,
 * dispatches reactive event, and notifies registry listeners.
 */
export function setVisibleAgentIds(agentIds: string[], tenantCode?: string): void {
  let tCode = (tenantCode || '').toLowerCase();
  if (!tCode && typeof window !== 'undefined') {
    try {
      const storedWorkspace =
        localStorage.getItem('tenant_code') ||
        localStorage.getItem('workspace_code');
      const user = getCurrentUser();
      tCode = (storedWorkspace || user?.tenantCode || '').toLowerCase();
    } catch {
      // fallback
    }
  }

  const storageKey = `samwad_visible_agents_${tCode || 'default'}`;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(storageKey, JSON.stringify(agentIds));
      window.dispatchEvent(
        new CustomEvent('samwad_agent_visibility_changed', {
          detail: { tenantCode: tCode, agentIds },
        })
      );
    } catch (err) {
      console.warn('Failed to save visible agents:', err);
    }
  }
  notifyListeners();
}

export interface AvailableAgentMeta {
  id: string;
  slug: string;
  name: string;
  description: string;
  avatarIcon: string;
  isEnabled: boolean;
}

/**
 * Returns metadata of all available operations agents and whether they are active in the current workspace.
 */
export function getAvailableAgentsMeta(tenantCode?: string): AvailableAgentMeta[] {
  const visibleList = getVisibleAgentIds(tenantCode);
  const isEnabled = (id: string, slug: string) => {
    return visibleList.some((allowed) => {
      const cleanAllowed = allowed.replace(/^(agent-|thr-agent-|thr-)/, '');
      return cleanAllowed === slug || allowed === id || cleanAllowed === id;
    });
  };

  return [
    {
      id: 'agent-system',
      slug: 'system',
      name: 'Samvad Assistant',
      description: 'System operations, operating branch, typography settings & PWA updates',
      avatarIcon: 'samwad-assistant',
      isEnabled: true,
    },
    {
      id: 'agent-stock',
      slug: 'stock',
      name: 'Agent Stock',
      description: 'Real-time stock ledger movements and warehouse inventory alerts',
      avatarIcon: 'agent-stock',
      isEnabled: isEnabled('agent-stock', 'stock'),
    },
    {
      id: 'agent-task',
      slug: 'task',
      name: 'Tasks',
      description: 'Team task tracking, location checklists, and common running chat',
      avatarIcon: 'agent-task',
      isEnabled: isEnabled('agent-task', 'task'),
    },
    {
      id: 'agent-purchase',
      slug: 'purchase',
      name: 'Purchase Assistant',
      description: 'Document-centric desk for Purchase Orders, bills, and auto-stock inwarding',
      avatarIcon: '🛒',
      isEnabled: isEnabled('agent-purchase', 'purchase'),
    },
    {
      id: 'agent-support',
      slug: 'support',
      name: 'Customer Care',
      description: 'Customer care queue, ticket triage, and resolution assistant',
      avatarIcon: 'customer-care',
      isEnabled: isEnabled('agent-support', 'support'),
    },
    {
      id: 'agent-subscriptions-manager',
      slug: 'subscriptions-manager',
      name: 'Subscriptions Manager',
      description: 'Subscription lifecycle, renewal notices, and recurring orders',
      avatarIcon: 'subscriptions-manager',
      isEnabled: isEnabled('agent-subscriptions-manager', 'subscriptions-manager'),
    },
    {
      id: 'agent-business-profile-manager',
      slug: 'business-profile-manager',
      name: 'Business Profile Manager',
      description: 'Organisation identity, business configuration, and statutory profiles',
      avatarIcon: '🏢',
      isEnabled: isEnabled('agent-business-profile-manager', 'business-profile-manager'),
    },
  ];
}

/**
 * Evaluates whether an agent belongs to the Samwad operations environment
 * and is enabled for the current workspace/tenant.
 */
export function isAllowedSamwadAgent(agent: SamwadAgent | any | string, tenantCode?: string): boolean {
  if (!agent) return false;

  const rawId = typeof agent === 'string' ? agent : (agent.slug || agent.id || '');
  const cleanId = rawId.replace(/^(agent-|thr-agent-|thr-)/, '');
  // Strip staff- prefix to get canonical slug for comparison
  const normalizedSlug = cleanId.replace(/^staff-/, '');

  // Customer-facing self-service agents are strictly barred from the Samwad operations environment
  if (
    cleanId === 'my-subscriptions' ||
    cleanId === 'customer-subscriptions' ||
    normalizedSlug === 'my-subscriptions' ||
    normalizedSlug === 'customer-subscriptions'
  ) {
    return false;
  }

  // Workspace / Tenant Visibility Policy Check (Issue #297)
  const visibleList = getVisibleAgentIds(tenantCode);
  const isAgentVisible = visibleList.some((allowed) => {
    const cleanAllowed = allowed.replace(/^(agent-|thr-agent-|thr-)/, '');
    const normAllowed = cleanAllowed.replace(/^staff-/, '');
    return (
      cleanAllowed === cleanId ||
      normAllowed === normalizedSlug ||
      cleanAllowed === normalizedSlug ||
      normAllowed === cleanId ||
      allowed === rawId ||
      allowed === cleanId ||
      allowed === `agent-${cleanId}` ||
      allowed === `agent-${normalizedSlug}` ||
      allowed === `agent-staff-${normalizedSlug}`
    );
  });

  if (!isAgentVisible) {
    return false;
  }

  if (typeof agent === 'string') {
    const local =
      agentsMap.get(agent) ||
      agentsMap.get(`agent-${cleanId}`) ||
      agentsMap.get(cleanId) ||
      agentsMap.get(`agent-staff-${normalizedSlug}`) ||
      agentsMap.get(`staff-${normalizedSlug}`) ||
      agentsMap.get(normalizedSlug);
    if (local) return isAllowedSamwadAgent(local, tenantCode);

    const core =
      getCoreAgent(agent) ||
      getCoreAgent(`agent-${cleanId}`) ||
      getCoreAgent(cleanId) ||
      getCoreAgent(`agent-staff-${normalizedSlug}`) ||
      getCoreAgent(`staff-${normalizedSlug}`) ||
      getCoreAgent(normalizedSlug);
    if (core) return isAllowedSamwadAgent(core, tenantCode);

    return ['system', 'stock', 'purchase', 'purchase-order', 'purchase-invoice', 'support', 'business-profile-manager', 'subscriptions-manager'].includes(normalizedSlug);
  }

  // 1. Tag / Application based resolution
  if (isAgentForApp(agent, 'samwad')) {
    return true;
  }
  if (agent.applications && (agent.applications.includes('samwad') || agent.applications.includes('all'))) {
    return true;
  }
  if (agent.tags && (agent.tags.includes('samwad') || agent.tags.includes('all'))) {
    return true;
  }

  // 2. Fallback to canonical operations assistants (normalize staff- prefix)
  return ['system', 'stock', 'purchase', 'purchase-order', 'purchase-invoice', 'support', 'business-profile-manager', 'subscriptions-manager'].includes(normalizedSlug);
}

function normalizeSamwadAgent(agent: any): SamwadAgent {
  if (!agent) return agent;
  if (!agent.tabs || agent.tabs.length === 0) {
    const Comp = agent.component;
    return {
      ...agent,
      tabs: [
        {
          id: 'workspace',
          label: (agent.name || 'WORKSPACE').toUpperCase(),
          component: ({ agent: ag, context, onBack, isMobile }: any) => {
            if (!Comp) return null;
            return React.createElement(Comp, { agent: ag, context, onBack, isMobile });
          },
        },
      ],
    };
  }
  return agent;
}

/**
 * Register a pluggable agent in Samwad
 */
export function registerSamwadAgent(agent: SamwadAgent): void {
  const cleanId = (agent.slug || agent.id || '').replace(/^(agent-|thr-agent-|thr-)/, '');
  if (cleanId === 'my-subscriptions' || cleanId === 'customer-subscriptions') {
    return;
  }
  const normalized = normalizeSamwadAgent(agent);
  agentsMap.set(normalized.id, normalized);
  if (normalized.slug && normalized.slug !== normalized.id) {
    agentsMap.set(normalized.slug, normalized);
  }
  try {
    registerCoreAgent(normalized as any);
  } catch (e) {
    // core-ui registration fallback
  }
  notifyListeners();
}

/**
 * Retrieve an agent by ID or slug
 */
export function getSamwadAgent(idOrSlug: string, tenantCode?: string): SamwadAgent | undefined {
  if (!idOrSlug) return undefined;
  if (!isAllowedSamwadAgent(idOrSlug, tenantCode)) return undefined;

  const cleanId = idOrSlug.replace(/^(agent-|thr-agent-|thr-)/, '');
  // Strip staff- prefix to try canonical slug as fallback key (Issue #135)
  const normalizedSlug = cleanId.replace(/^staff-/, '');

  const local =
    agentsMap.get(idOrSlug) ||
    agentsMap.get(`agent-${cleanId}`) ||
    agentsMap.get(cleanId) ||
    agentsMap.get(`agent-staff-${normalizedSlug}`) ||
    agentsMap.get(`staff-${normalizedSlug}`) ||
    agentsMap.get(normalizedSlug);
  if (local) return normalizeSamwadAgent(local);

  const core =
    getCoreAgent(idOrSlug) ||
    getCoreAgent(`agent-${cleanId}`) ||
    getCoreAgent(cleanId) ||
    getCoreAgent(`agent-staff-${normalizedSlug}`) ||
    getCoreAgent(`staff-${normalizedSlug}`) ||
    getCoreAgent(normalizedSlug);
  if (core && isAllowedSamwadAgent(core, tenantCode)) {
    return normalizeSamwadAgent(core);
  }
  return undefined;
}

/**
 * Return all unique registered agents for Samwad enabled in the current workspace
 */
export function getAllSamwadAgents(tenantCode?: string): SamwadAgent[] {
  const unique = new Map<string, SamwadAgent>();
  try {
    const coreList = getCoreAgents('samwad');
    coreList.forEach((a) => {
      if (isAllowedSamwadAgent(a, tenantCode)) {
        unique.set(a.id, normalizeSamwadAgent(a));
      }
    });
  } catch (e) {
    // Fallback if core-ui registry is not populated yet
  }
  agentsMap.forEach((agent) => {
    if (isAllowedSamwadAgent(agent, tenantCode)) {
      unique.set(agent.id, normalizeSamwadAgent(agent));
    }
  });
  return Array.from(unique.values()).sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return a.name.localeCompare(b.name);
  });
}

/**
 * Reactive hook for UI components to consume registered agents
 */
export function useSamwadAgents() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const handleChange = () => setTick((prev) => prev + 1);
    listeners.add(handleChange);
    if (typeof window !== 'undefined') {
      window.addEventListener('samwad_agent_visibility_changed', handleChange);
      window.addEventListener('storage', handleChange);
    }
    return () => {
      listeners.delete(handleChange);
      if (typeof window !== 'undefined') {
        window.removeEventListener('samwad_agent_visibility_changed', handleChange);
        window.removeEventListener('storage', handleChange);
      }
    };
  }, []);

  const agents = useMemo(() => getAllSamwadAgents(), [tick]);

  return {
    agents,
    getAgent: getSamwadAgent,
  };
}
