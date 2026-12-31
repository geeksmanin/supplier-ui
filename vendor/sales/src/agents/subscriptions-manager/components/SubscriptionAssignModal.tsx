import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { SubscriptionAssignModalProps } from './SubscriptionAssignModal.types';
import { useSubscriptionAssignModal } from './useSubscriptionAssignModal';
import { SubscriptionAssignModalDesktop } from './SubscriptionAssignModal.desktop';
import { SubscriptionAssignModalMobile } from './SubscriptionAssignModal.mobile';

export * from './SubscriptionAssignModal.types';

export const SubscriptionAssignModal: React.FC<SubscriptionAssignModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const viewProps = useSubscriptionAssignModal(props);
  return isDesktop ? (
    <SubscriptionAssignModalDesktop {...viewProps} />
  ) : (
    <SubscriptionAssignModalMobile {...viewProps} />
  );
};
