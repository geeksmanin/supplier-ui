import { SubscriptionItem } from '../../../hooks/useSubscriptionManagement';

export interface SubscriptionAssignModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: SubscriptionItem | null;
  onSuccess: (updatedSub: SubscriptionItem) => void;
  onAssignSubscription?: (id: string, payload: { assigned_staff_id?: string; assigned_team_id?: string; remarks?: string }) => Promise<any>;
}
