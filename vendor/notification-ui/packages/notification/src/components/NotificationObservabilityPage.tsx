import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useNotificationObservability } from '../hooks/useNotificationObservability';
import { NotificationObservabilityPageDesktop } from './NotificationObservabilityPage.desktop';
import { NotificationObservabilityPageMobile } from './NotificationObservabilityPage.mobile';

export const NotificationObservabilityPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const obs = useNotificationObservability();
  return isDesktop ? <NotificationObservabilityPageDesktop obs={obs} /> : <NotificationObservabilityPageMobile />;
};
