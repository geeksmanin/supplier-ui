import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { SubscriptionRenewModalProps } from './SubscriptionRenewModal.types';
import { SubscriptionRenewModalDesktop } from './SubscriptionRenewModal.desktop';
import { SubscriptionRenewModalMobile } from './SubscriptionRenewModal.mobile';

export * from './SubscriptionRenewModal.types';

export const SubscriptionRenewModal: React.FC<SubscriptionRenewModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? (
    <SubscriptionRenewModalDesktop {...props} />
  ) : (
    <SubscriptionRenewModalMobile {...props} />
  );
};
