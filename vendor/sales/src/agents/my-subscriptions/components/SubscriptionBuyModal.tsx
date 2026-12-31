import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useSubscriptionBuyModal } from './useSubscriptionBuyModal';
import { SubscriptionBuyModalDesktop } from './SubscriptionBuyModal.desktop';
import { SubscriptionBuyModalMobile } from './SubscriptionBuyModal.mobile';
import type { SubscriptionBuyModalProps } from './SubscriptionBuyModal.types';

export type { OrgOption, SubscriptionBuyModalProps } from './SubscriptionBuyModal.types';

export const SubscriptionBuyModal: React.FC<SubscriptionBuyModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const viewProps = useSubscriptionBuyModal(props);

  return isDesktop ? (
    <SubscriptionBuyModalDesktop {...viewProps} />
  ) : (
    <SubscriptionBuyModalMobile {...viewProps} />
  );
};
