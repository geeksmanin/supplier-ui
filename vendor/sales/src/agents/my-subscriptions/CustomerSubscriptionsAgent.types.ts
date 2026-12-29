import { AgentConfig, AgentContext } from '@geeksman/core-ui';
import { SubscriptionItem } from '../../hooks/useSubscriptionManagement';
import type { RenewButtonMode } from '../../utils/subscriptionPortalPolicy';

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
  onRenew?: (sub: SubscriptionItem) => void;
  onOpenBuyModal?: (orgId?: string) => void;
  showBuyLicense?: boolean;
  showRenewPlan?: boolean;
  renewButtonMode?: RenewButtonMode;
  renewCardNode?: React.ReactNode;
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

const SUB_STATUS_SORT_RANK: Record<string, number> = {
  ACTIVE: 1,
  EXPIRING: 1,
  EXPIRED: 2,
  CANCELLED: 3,
};

export interface GroupedSubscriptionSection {
  orgId: string;
  orgName: string;
  isPrimary?: boolean;
  subscriptions: SubscriptionItem[];
}

export const RENEWAL_WINDOW_DAYS = 15;

export const getEffectiveSubscriptionStatus = (sub: Pick<SubscriptionItem, 'status' | 'end_date'>): string => {
  const rawStatus = String(sub.status || '').toUpperCase();
  if (rawStatus === 'CANCELLED' || rawStatus === 'EXPIRED' || rawStatus === 'INACTIVE') return rawStatus;
  if (sub.end_date) {
    const end = new Date(sub.end_date).getTime();
    if (!Number.isNaN(end)) {
      if (end <= Date.now()) return 'EXPIRED';
      const remainingDays = Math.ceil((end - Date.now()) / (1000 * 3600 * 24));
      if (remainingDays <= 30) return 'EXPIRING';
      return 'ACTIVE';
    }
  }
  return sub.status || 'ACTIVE';
};

/**
 * Determines whether the Renew Plan action should be visible for a subscription:
 * - Hidden for cancelled/inactive subscriptions
 * - Visible for expired subscriptions
 * - Visible only when remaining validity is <= 15 days
 */
export const isSubscriptionRenewalVisible = (
  sub: Pick<SubscriptionItem, 'status' | 'end_date'> | null | undefined,
  mode: RenewButtonMode = 'expiring_or_expired'
): boolean => {
  if (!sub || mode === 'never') return false;
  const rawStatus = String(sub.status || '').toUpperCase();
  if (rawStatus === 'CANCELLED' || rawStatus === 'INACTIVE') return false;
  const effectiveStatus = getEffectiveSubscriptionStatus(sub);
  if (effectiveStatus === 'CANCELLED' || effectiveStatus === 'INACTIVE') return false;
  if (mode === 'always') return true;
  if (effectiveStatus === 'EXPIRED') return true;
  if (mode === 'expired_only') return false;
  if (!sub.end_date) return false;
  const end = new Date(sub.end_date).getTime();
  if (Number.isNaN(end)) return false;
  if (end <= Date.now()) return true;
  const remainingDays = Math.ceil((end - Date.now()) / (1000 * 3600 * 24));
  return remainingDays <= RENEWAL_WINDOW_DAYS;
};

export const getOrgDisplayName = (org: any): string =>
  String(org?.trade_name || org?.name || 'Business').trim() || 'Business';

/**
 * Resolves a subscription's owning organisation cleanly:
 * prefers explicit `owner_id` (self-service B2B org target) before falling back to `customer_id`.
 */
export const resolveSubscriptionOrg = (sub: SubscriptionItem, organisations?: any[]): any | null => {
  if (!organisations || organisations.length === 0) return null;
  if (sub.owner_id) {
    const byOwner = organisations.find((org: any) => org.id === sub.owner_id);
    if (byOwner) return byOwner;
  }
  if (sub.customer_id) {
    const byCustomer = organisations.find((org: any) => org.id === sub.customer_id);
    if (byCustomer) return byCustomer;
  }
  return null;
};

export const sortOrganisations = <T extends Record<string, any>>(organisations: T[]): T[] => {
  return [...organisations].sort((a, b) => {
    const primaryDiff = Number(Boolean(b?.is_primary)) - Number(Boolean(a?.is_primary));
    if (primaryDiff !== 0) return primaryDiff;
    const nameDiff = getOrgDisplayName(a).localeCompare(getOrgDisplayName(b), undefined, {
      sensitivity: 'base',
      numeric: true,
    });
    if (nameDiff !== 0) return nameDiff;
    return String(a?.id || '').localeCompare(String(b?.id || ''));
  });
};

export const sortSubscriptions = (subscriptions: SubscriptionItem[]): SubscriptionItem[] => {
  return [...subscriptions].sort((a, b) => {
    const rankA = SUB_STATUS_SORT_RANK[getEffectiveSubscriptionStatus(a)] ?? 9;
    const rankB = SUB_STATUS_SORT_RANK[getEffectiveSubscriptionStatus(b)] ?? 9;
    if (rankA !== rankB) return rankA - rankB;

    const endA = a.end_date ? new Date(a.end_date).getTime() : Number.NEGATIVE_INFINITY;
    const endB = b.end_date ? new Date(b.end_date).getTime() : Number.NEGATIVE_INFINITY;
    const safeEndA = Number.isNaN(endA) ? Number.NEGATIVE_INFINITY : endA;
    const safeEndB = Number.isNaN(endB) ? Number.NEGATIVE_INFINITY : endB;
    if (safeEndA !== safeEndB) return safeEndB - safeEndA;

    const nameDiff = String(a.subscription_name || '').localeCompare(
      String(b.subscription_name || ''),
      undefined,
      { sensitivity: 'base', numeric: true }
    );
    if (nameDiff !== 0) return nameDiff;
    return String(a.id || '').localeCompare(String(b.id || ''));
  });
};

export const buildGroupedSubscriptionSections = ({
  organisations,
  subscriptions,
  searchQuery,
  statusFilter,
}: {
  organisations: any[];
  subscriptions: SubscriptionItem[];
  searchQuery: string;
  statusFilter: string;
}): GroupedSubscriptionSection[] => {
  if (!organisations || organisations.length === 0) {
    return [
      {
        orgId: 'all',
        orgName: 'All Subscriptions',
        subscriptions: sortSubscriptions(subscriptions),
      },
    ];
  }

  const sortedOrgs = sortOrganisations(organisations);
  const subsByOrgId = new Map<string, SubscriptionItem[]>();
  sortedOrgs.forEach((org: any) => subsByOrgId.set(org.id, []));

  const unassigned: SubscriptionItem[] = [];
  subscriptions.forEach((sub) => {
    const matchedOrg = resolveSubscriptionOrg(sub, sortedOrgs);
    if (matchedOrg && subsByOrgId.has(matchedOrg.id)) {
      subsByOrgId.get(matchedOrg.id)!.push(sub);
    } else {
      unassigned.push(sub);
    }
  });

  const activeGroups: GroupedSubscriptionSection[] = [];
  const emptyGroups: GroupedSubscriptionSection[] = [];
  const trimmedSearch = searchQuery.trim().toLowerCase();

  sortedOrgs.forEach((org: any) => {
    const orgName = getOrgDisplayName(org);
    const orgSubs = sortSubscriptions(subsByOrgId.get(org.id) || []);

    if (orgSubs.length > 0) {
      activeGroups.push({
        orgId: org.id,
        orgName,
        isPrimary: org.is_primary,
        subscriptions: orgSubs,
      });
    } else if (statusFilter === 'ALL') {
      const matchesOrg = !trimmedSearch || orgName.toLowerCase().includes(trimmedSearch);
      if (matchesOrg) {
        emptyGroups.push({
          orgId: org.id,
          orgName,
          isPrimary: org.is_primary,
          subscriptions: [],
        });
      }
    }
  });

  const groups: GroupedSubscriptionSection[] = [...activeGroups, ...emptyGroups];
  if (unassigned.length > 0) {
    groups.push({
      orgId: 'unassigned',
      orgName: 'General / Other Licenses',
      subscriptions: sortSubscriptions(unassigned),
    });
  }

  return groups;
};
