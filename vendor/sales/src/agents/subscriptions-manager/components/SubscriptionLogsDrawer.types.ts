import { SubscriptionItem, SubscriptionLog } from '../../../hooks/useSubscriptionManagement';

export interface SubscriptionLogsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: SubscriptionItem | null;
  fetchSubscriptionLogs: (id: string) => Promise<SubscriptionLog[]>;
}

export interface SubscriptionLogsDrawerViewProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: SubscriptionItem | null;
  logs: SubscriptionLog[];
  loading: boolean;
}
