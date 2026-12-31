import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { SubscriptionLogsDrawerProps } from './SubscriptionLogsDrawer.types';
import { useSubscriptionLogsDrawer } from './useSubscriptionLogsDrawer';
import { SubscriptionLogsDrawerDesktop } from './SubscriptionLogsDrawer.desktop';
import { SubscriptionLogsDrawerMobile } from './SubscriptionLogsDrawer.mobile';

export type { SubscriptionLogsDrawerProps } from './SubscriptionLogsDrawer.types';

export const SubscriptionLogsDrawer: React.FC<SubscriptionLogsDrawerProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const viewProps = useSubscriptionLogsDrawer(props);

  return isDesktop ? (
    <SubscriptionLogsDrawerDesktop {...viewProps} />
  ) : (
    <SubscriptionLogsDrawerMobile {...viewProps} />
  );
};
