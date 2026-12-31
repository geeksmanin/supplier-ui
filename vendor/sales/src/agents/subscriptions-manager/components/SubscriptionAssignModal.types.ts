import React from 'react';
import { SubscriptionItem } from '../../../hooks/useSubscriptionManagement';

export interface SubscriptionAssignModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: SubscriptionItem | null;
  onSuccess: (updatedSub: SubscriptionItem) => void;
  onAssignSubscription?: (id: string, payload: { assigned_staff_id?: string; assigned_team_id?: string; remarks?: string }) => Promise<any>;
}

export interface SubscriptionAssignModalViewProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: SubscriptionItem | null;
  loading: boolean;
  selectedStaffId: string;
  setSelectedStaffId: (val: string) => void;
  selectedTeamId: string;
  setSelectedTeamId: (val: string) => void;
  remarks: string;
  setRemarks: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}
