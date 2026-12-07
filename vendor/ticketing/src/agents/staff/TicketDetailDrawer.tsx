import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { TicketDetailDrawerProps } from './TicketDetailDrawer.types';
import { TicketDetailDrawerDesktop } from './TicketDetailDrawer.desktop';
import { TicketDetailDrawerMobile } from './TicketDetailDrawer.mobile';
import { useTicketDetailDrawer } from './useTicketDetailDrawer';

/**
 * Responsive Hub for TicketDetailDrawer
 * Renders slide-over right drawer on desktop and Apple HIG bottom sheet on mobile.
 */
export const TicketDetailDrawer: React.FC<TicketDetailDrawerProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const drawerState = useTicketDetailDrawer(props);
  return isDesktop ? (
    <TicketDetailDrawerDesktop {...props} drawerState={drawerState} />
  ) : (
    <TicketDetailDrawerMobile {...props} drawerState={drawerState} />
  );
};

export { TicketDetailDrawerDesktop } from './TicketDetailDrawer.desktop';
export { TicketDetailDrawerMobile } from './TicketDetailDrawer.mobile';
export type { TicketDetailDrawerProps, TicketCallerInfo, TicketBusinessInfo } from './TicketDetailDrawer.types';
