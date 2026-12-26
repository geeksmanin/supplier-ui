import { Subscription } from './Subscriptions';

export interface SubscriptionViewProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: Subscription | null;
  organisations: any[];
  teams: any[];
  staffList: any[];
  onEdit?: (sub: Subscription) => void;
  onRenew?: (sub: Subscription) => void;
  onAssign?: (sub: Subscription) => void;
  onCancel?: (sub: Subscription) => void;
}
