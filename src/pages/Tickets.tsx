import React from 'react';
import { TicketsDesktop } from './Tickets.desktop';
import { TicketsMobile } from './Tickets.mobile';
import {
  useSupplierTicketsPage,
  Ticket,
  ReferenceItem,
  TicketsProps,
} from '../hooks/useSupplierTicketsPage';

export type { Ticket, ReferenceItem, TicketsProps };

export const Tickets: React.FC = () => {
  const { isDesktop, viewProps } = useSupplierTicketsPage();
  return isDesktop ? <TicketsDesktop {...viewProps} /> : <TicketsMobile {...viewProps} />;
};
