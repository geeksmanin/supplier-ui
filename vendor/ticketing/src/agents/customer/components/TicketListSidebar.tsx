import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { TicketListSidebarProps } from './TicketListSidebar.types';
import { TicketListSidebarDesktop } from './TicketListSidebar.desktop';
import { TicketListSidebarMobile } from './TicketListSidebar.mobile';

export * from './TicketListSidebar.types';

export const TicketListSidebar: React.FC<TicketListSidebarProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? <TicketListSidebarDesktop {...props} /> : <TicketListSidebarMobile {...props} />;
};
