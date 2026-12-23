import { SubscriptionItem } from '../../../hooks/useSubscriptionManagement';

export interface SubscriptionRenewModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: SubscriptionItem | null;
  onSuccess: (updatedSub: SubscriptionItem) => void;
  onRenewSubscription?: (id: string, payload: { duration_months: number; remarks?: string }) => Promise<any>;
}
