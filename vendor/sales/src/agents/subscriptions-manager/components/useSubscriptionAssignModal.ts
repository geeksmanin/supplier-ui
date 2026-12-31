import { useState, useEffect } from 'react';
import { useToast } from '@geeksman/core-ui';
import { SubscriptionItem } from '../../../hooks/useSubscriptionManagement';
import { SubscriptionAssignModalProps, SubscriptionAssignModalViewProps } from './SubscriptionAssignModal.types';

export function useSubscriptionAssignModal({
  isOpen,
  onClose,
  subscription,
  onSuccess,
  onAssignSubscription,
}: SubscriptionAssignModalProps): SubscriptionAssignModalViewProps {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    if (isOpen && subscription) {
      setSelectedStaffId(subscription.assigned_staff_id || '');
      setSelectedTeamId(subscription.assigned_team_id || '');
      setRemarks('');
    }
  }, [isOpen, subscription]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subscription) return;
    setLoading(true);
    try {
      if (onAssignSubscription) {
        await onAssignSubscription(subscription.id, {
          assigned_staff_id: selectedStaffId,
          assigned_team_id: selectedTeamId,
          remarks: remarks || 'Staff assigned via Subscriptions Manager Agent',
        });
      }
      const updated: SubscriptionItem = {
        ...subscription,
        assigned_staff_id: selectedStaffId,
        assigned_team_id: selectedTeamId,
      };
      showToast('Staff assignment updated successfully', 'success');
      onSuccess(updated);
      onClose();
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to update assignment';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return {
    isOpen,
    onClose,
    subscription,
    loading,
    selectedStaffId,
    setSelectedStaffId,
    selectedTeamId,
    setSelectedTeamId,
    remarks,
    setRemarks,
    onSubmit: handleSubmit,
  };
}
