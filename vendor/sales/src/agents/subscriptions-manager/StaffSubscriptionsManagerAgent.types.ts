import { AgentConfig, AgentContext } from '@geeksman/core-ui';
import { SubscriptionItem, SubscriptionKpis, SubscriptionLog } from '../../hooks/useSubscriptionManagement';

export interface StaffSubscriptionsManagerAgentProps {
  agent?: AgentConfig;
  context?: AgentContext;
  onBack?: () => void;
  isMobile?: boolean;
}

export interface StaffSubscriptionsManagerAgentViewProps extends StaffSubscriptionsManagerAgentProps {
  subscriptions: SubscriptionItem[];
  total: number;
  loading: boolean;
  loadingMore?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  kpis: SubscriptionKpis;
  selectedSubscription: SubscriptionItem | null;
  mode: 'directory' | 'detail' | 'create';
  searchQuery: string;
  statusFilter: string;
  onSelectSubscription: (sub: SubscriptionItem) => void;
  onSetMode: (mode: 'directory' | 'detail' | 'create') => void;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFilterClick: (status: string) => void;
  onRefresh: () => void;
  createSubscription: (payload: any) => Promise<SubscriptionItem | null>;
  onSubscriptionCreated: (sub: SubscriptionItem) => void;
  onSubscriptionUpdated: (sub: SubscriptionItem) => void;
  onOpenRenewModal: (sub: SubscriptionItem) => void;
  onOpenAssignModal: (sub: SubscriptionItem) => void;
  onOpenLogsModal: (sub: SubscriptionItem) => void;
  onCancelSubscription: (sub: SubscriptionItem) => void;
  variantPhotoMap?: Record<string, string>;
}
