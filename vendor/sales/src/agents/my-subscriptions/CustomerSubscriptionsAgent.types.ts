import { AgentConfig, AgentContext } from '@geeksman/core-ui';
import { SubscriptionItem } from '../../hooks/useSubscriptionManagement';

export interface CustomerSubscriptionsAgentProps {
  agent?: AgentConfig;
  context?: AgentContext;
  customerId?: string;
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
  onSelectSub: (id: string) => void;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFilterClick: (status: string) => void;
  onRefresh: () => void;
  onRenew: (sub: SubscriptionItem) => void;
  onOpenBuyModal?: (orgId?: string) => void;
}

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
