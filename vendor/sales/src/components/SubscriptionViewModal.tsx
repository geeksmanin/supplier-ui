import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { SubscriptionViewProps } from './SubscriptionView.types';
import { SubscriptionViewDesktop } from './SubscriptionView.desktop';
import { SubscriptionViewMobile } from './SubscriptionView.mobile';

export type { SubscriptionViewProps as SubscriptionViewModalProps } from './SubscriptionView.types';

export const SubscriptionViewModal: React.FC<SubscriptionViewProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? <SubscriptionViewDesktop {...props} /> : <SubscriptionViewMobile {...props} />;
};

export { SubscriptionViewDesktop, SubscriptionViewMobile };
