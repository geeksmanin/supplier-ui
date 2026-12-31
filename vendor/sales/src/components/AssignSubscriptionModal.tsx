import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useAssignSubscriptionModal } from '../hooks/useAssignSubscriptionModal';
import { AssignSubscriptionModalDesktop } from './AssignSubscriptionModal.desktop';
import { AssignSubscriptionModalMobile } from './AssignSubscriptionModal.mobile';

import type { AssignSubscriptionModalProps } from './AssignSubscriptionModal.types';
export type { AssignSubscriptionModalProps };

export const AssignSubscriptionModal: React.FC<AssignSubscriptionModalProps> = (props) => {
  const isMobile = useIsMobile();
  const state = useAssignSubscriptionModal(props);

  const viewProps = {
    isOpen: props.isOpen,
    onClose: props.onClose,
    subscription: props.subscription,
    loading: state.loading,
    loadingStaff: state.loadingStaff,
    targetTeamId: state.targetTeamId,
    setTargetTeamId: state.setTargetTeamId,
    targetStaffId: state.targetStaffId,
    setTargetStaffId: state.setTargetStaffId,
    remarks: state.remarks,
    setRemarks: state.setRemarks,
    teamOptions: state.teamOptions,
    staffOptions: state.staffOptions,
    onRefreshStaff: () => state.fetchStaff(true),
    onSaveAssignment: state.handleSaveAssignment,
  };

  return isMobile ? (
    <AssignSubscriptionModalMobile {...viewProps} />
  ) : (
    <AssignSubscriptionModalDesktop {...viewProps} />
  );
};
