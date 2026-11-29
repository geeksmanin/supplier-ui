import React from 'react';
import { TicketsDesktop } from './Tickets.desktop';
import { TicketsMobile } from './Tickets.mobile';
import { useTicketsWorkspace } from './useTicketsWorkspace';

export {
  isPurchaseTicket,
  isSalesOrderTicket,
  isEnquiryTicket,
  isSupportChatTicket,
  getTicketDisplayTitle,
  doesTicketMatchTab,
  sortTickets,
} from './ticketHelpers';

export const Tickets: React.FC = () => {
  const { isDesktop, viewProps } = useTicketsWorkspace();
  return isDesktop ? <TicketsDesktop {...viewProps} /> : <TicketsMobile {...viewProps} />;
};
