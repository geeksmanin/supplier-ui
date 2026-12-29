import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useNotificationObservability } from '../hooks/useNotificationObservability';
import { NotificationObservabilityPageDesktop } from './NotificationObservabilityPage.desktop';
import { NotificationObservabilityPageMobile } from './NotificationObservabilityPage.mobile';

export const NotificationObservabilityPage: React.FC = () => {
  const isMobile = useIsMobile();
  const state = useNotificationObservability();

  return isMobile ? (
    <NotificationObservabilityPageMobile {...state} />
  ) : (
    <NotificationObservabilityPageDesktop {...state} />
  );
};
