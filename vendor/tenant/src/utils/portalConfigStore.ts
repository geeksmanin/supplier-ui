import { getAppConfig } from '@geeksman/core-ui';

export interface PortalSummaryConfig {
  portal_code: string;
  display_name: string;
  is_enabled: boolean;
  landing_mode: string;
  default_route: string;
  default_agent_id?: string;
  visible_agents: string[];
  app_name?: string;
  logo_url?: string;
  favicon_url?: string;
  theme_color?: string;
  settings: Record<string, any>;
  updated_at?: string;
}

export const PORTAL_CONFIG_STORAGE_PREFIX = 'portal_configs_';
export const PORTAL_CONFIG_UPDATED_EVENT = 'tenant_portal_config_updated';

const readRawPortalConfigs = (tenantCode: string): string | null => {
  const trimmed = String(tenantCode || '').trim();
  if (!trimmed) return null;
  const exactKey = `${PORTAL_CONFIG_STORAGE_PREFIX}${trimmed}`;
  const lowerKey = `${PORTAL_CONFIG_STORAGE_PREFIX}${trimmed.toLowerCase()}`;
  const direct = localStorage.getItem(exactKey) || localStorage.getItem(lowerKey);
  if (direct) return direct;

  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.toLowerCase() === lowerKey) {
      return localStorage.getItem(k);
    }
  }
  return null;
};

export const getStoredPortalConfigs = (
  tenantCode?: string
): Record<string, PortalSummaryConfig> => {
  if (typeof window === 'undefined') return {};
  const tc =
    tenantCode ||
    localStorage.getItem('tenant_code') ||
    getAppConfig().tenantCode ||
    'platform';
  try {
    const raw = readRawPortalConfigs(tc);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

export const persistPortalConfigs = (
  tenantCode: string,
  portals?: Record<string, PortalSummaryConfig>
): void => {
  const trimmed = String(tenantCode || '').trim();
  if (typeof window === 'undefined' || !trimmed || !portals) return;
  try {
    const payload = JSON.stringify(portals);
    const lowerKey = `${PORTAL_CONFIG_STORAGE_PREFIX}${trimmed.toLowerCase()}`;
    localStorage.setItem(lowerKey, payload);
    if (trimmed !== trimmed.toLowerCase()) {
      localStorage.setItem(`${PORTAL_CONFIG_STORAGE_PREFIX}${trimmed}`, payload);
    }
    window.dispatchEvent(
      new CustomEvent(PORTAL_CONFIG_UPDATED_EVENT, {
        detail: { tenant_code: trimmed, portals },
      })
    );
  } catch {
    // ignore storage quota errors
  }
};
