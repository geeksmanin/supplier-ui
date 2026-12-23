import { getCurrentUser } from '@geeksman/core-ui';
import { ParsedIncomingStockTask, parseIncomingStockTaskMessage } from './incomingStockParser';

export interface TaskMessageParserPlugin {
  id: string;
  name: string;
  description: string;
  defaultTenants?: string[];
  parse: (text: string) => ParsedIncomingStockTask | null;
}

const parserRegistry = new Map<string, TaskMessageParserPlugin>();

export function registerTaskMessageParser(plugin: TaskMessageParserPlugin): void {
  parserRegistry.set(plugin.id, plugin);
}

export function getRegisteredTaskParsers(): TaskMessageParserPlugin[] {
  return Array.from(parserRegistry.values());
}

function getParserStorageKey(): string {
  const user = getCurrentUser();
  const tenant = (
    (typeof localStorage !== 'undefined' && (localStorage.getItem('tenant_code') || localStorage.getItem('workspace_code'))) ||
    user?.tenantCode ||
    'default'
  ).toLowerCase();
  return `task_agent_enabled_parsers_${tenant}`;
}

export function getEnabledTaskParserIds(): string[] {
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    try {
      const saved = localStorage.getItem(getParserStorageKey());
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
  }
  const user = getCurrentUser();
  const tenant = (user?.tenantCode || '').toLowerCase();
  return getRegisteredTaskParsers()
    .filter((p) => !p.defaultTenants || p.defaultTenants.includes(tenant))
    .map((p) => p.id);
}

export function setEnabledTaskParserIds(ids: string[]): void {
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(getParserStorageKey(), JSON.stringify(ids));
      window.dispatchEvent(new CustomEvent('task_agent_parsers_changed', { detail: { ids } }));
    } catch {
      // ignore storage errors
    }
  }
}

export function parseTaskMessageWithRegistry(
  text: string,
  enabledIds?: string[]
): { parser: TaskMessageParserPlugin; result: ParsedIncomingStockTask } | null {
  const activeIds = enabledIds ?? getEnabledTaskParserIds();
  for (const id of activeIds) {
    const plugin = parserRegistry.get(id);
    if (!plugin) continue;
    const result = plugin.parse(text);
    if (result) {
      return { parser: plugin, result };
    }
  }
  return null;
}

// Built-in opt-in/default plugin for Incoming Received Stocks checklists
registerTaskMessageParser({
  id: 'incoming-stock',
  name: 'Incoming Rec Stocks',
  description: 'Formats Physical / Received Stocks room checklists into trackable cards',
  parse: parseIncomingStockTaskMessage,
});

