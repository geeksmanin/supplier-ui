import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { TicketDetailsDrawerProps } from './TicketDetailsDrawer.types';
import { TicketDetailsDrawerDesktop } from './TicketDetailsDrawer.desktop';
import { TicketDetailsDrawerMobile } from './TicketDetailsDrawer.mobile';

export const TicketDetailsDrawer: React.FC<TicketDetailsDrawerProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return <TicketDetailsDrawerDesktop {...props} />;
  }

  return <TicketDetailsDrawerMobile {...props} />;
};
