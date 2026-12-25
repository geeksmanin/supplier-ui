import React from 'react';
import { SubscriptionsDesktop } from './Subscriptions.desktop';
import { SubscriptionsMobile } from './Subscriptions.mobile';
import { SubscriptionsActionModals } from './SubscriptionsActionModals';
import { useSubscriptionsPage } from '../hooks/useSubscriptionsPage';

export * from './Subscriptions.types';

/** Responsive hub for Subscription List Desktop and Mobile views. */
export const Subscriptions: React.FC = () => {
  const { isDesktop, viewProps, ...modalProps } = useSubscriptionsPage();

  return (
    <>
      {isDesktop ? <SubscriptionsDesktop {...viewProps} /> : <SubscriptionsMobile {...viewProps} />}
      <SubscriptionsActionModals {...modalProps} />
    </>
  );
};
