import React from 'react';
import { TicketsDesktop } from './Tickets.desktop';
import { TicketsMobile } from './Tickets.mobile';
import { useLegacyTicketsWorkspace } from './useLegacyTicketsWorkspace';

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
  const { isDesktop, viewProps } = useLegacyTicketsWorkspace();
  return isDesktop ? <TicketsDesktop {...viewProps} /> : <TicketsMobile {...viewProps} />;
};
