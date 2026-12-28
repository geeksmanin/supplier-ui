import { useState, useEffect } from 'react';
import { AgentConfig, AgentContext, getAppConfig } from '@geeksman/core-ui';
import { SubscriptionItem } from '../../hooks/useSubscriptionManagement';

export type RenewButtonMode = 'never' | 'expiring_or_expired' | 'expired_only' | 'always';

export interface CustomerSubscriptionsAgentProps {
  agent?: AgentConfig;
  context?: AgentContext;
  customerId?: string;
  renewButtonMode?: RenewButtonMode;
  onBack?: () => void;
  isMobile?: boolean;
}

export interface CustomerSubscriptionsAgentViewProps extends CustomerSubscriptionsAgentProps {
  subscriptions: SubscriptionItem[];
  counts?: { total: number; active: number; expiring: number; expired: number; };
  loading: boolean;
  searchQuery: string;
  statusFilter: string;
  selectedSubId: string | null;
  organisations: any[];
  renewButtonMode: RenewButtonMode;
  onSelectSub: (id: string) => void;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFilterClick: (status: string) => void;
  onRefresh: () => void;
  onRenew: (sub: SubscriptionItem) => void;
  onOpenBuyModal?: (orgId?: string) => void;
}

export const shouldShowRenewButton = (
  sub: SubscriptionItem | null | undefined,
  mode: RenewButtonMode = 'expiring_or_expired'
): boolean => {
  if (!sub || mode === 'never') return false;
  if (mode === 'always') return true;
  const status = getEffectiveSubscriptionStatus(sub);
  if (mode === 'expired_only') return status === 'EXPIRED';
  return status === 'EXPIRING' || status === 'EXPIRED';
};

export const usePortalRenewButtonMode = (override?: RenewButtonMode): RenewButtonMode => {
  const [storedMode, setStoredMode] = useState<RenewButtonMode>(() => readPortalRenewButtonMode());

  useEffect(() => {
    const syncMode = () => setStoredMode(readPortalRenewButtonMode());
    window.addEventListener('tenant_portal_config_updated', syncMode);
    window.addEventListener('storage', syncMode);
    return () => {
      window.removeEventListener('tenant_portal_config_updated', syncMode);
      window.removeEventListener('storage', syncMode);
    };
  }, []);

  return override || storedMode;
};

export const readPortalRenewButtonMode = (): RenewButtonMode => {
  if (typeof window === 'undefined') return 'expiring_or_expired';
  try {
    const tc =
      localStorage.getItem('tenant_code') ||
      localStorage.getItem('workspace_code') ||
      getAppConfig().tenantCode ||
      getAppConfig().defaultTenant ||
      'platform';
    const raw = localStorage.getItem(`portal_configs_${tc}`);
    if (!raw) return 'expiring_or_expired';
    const parsed = JSON.parse(raw);
    const mode = parsed?.customer?.settings?.renew_button_mode;
    if (
      mode === 'never' ||
      mode === 'expiring_or_expired' ||
      mode === 'expired_only' ||
      mode === 'always'
    ) {
      return mode;
    }
  } catch {
    // ignore storage errors
  }
  return 'expiring_or_expired';
};

export const resolveParam = (key: string, explicit?: string): string | undefined => {
  if (explicit || typeof window === 'undefined') return explicit;
  const url = new URLSearchParams(window.location.search);
  if (url.has(key)) return url.get(key) || undefined;
  if (window.location.hash.includes('?')) {
    return new URLSearchParams(window.location.hash.slice(window.location.hash.indexOf('?') + 1)).get(key) || undefined;
  }
  return undefined;
};

export const getEffectiveSubscriptionStatus = (sub: SubscriptionItem): string => {
  if (sub.status === 'CANCELLED') return 'CANCELLED';
  if (sub.end_date) {
    const end = new Date(sub.end_date).getTime();
    const remainingDays = Math.round((end - Date.now()) / (1000 * 3600 * 24));
    if (remainingDays <= 0) return 'EXPIRED';
    if (remainingDays <= 30) return 'EXPIRING';
    return 'ACTIVE';
  }
  return sub.status || 'ACTIVE';
};
