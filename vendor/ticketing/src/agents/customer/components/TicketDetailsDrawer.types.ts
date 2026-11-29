import React from 'react';
import { CustomerTicketSummary } from '../../../types/customerSupport';

export interface TicketDetailsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  ticket: CustomerTicketSummary;
  onResolveTicket?: (ticketId: string) => void;
}

export interface TicketDetailsDrawerViewProps {
  isOpen: boolean;
  onClose: () => void;
  ticket: CustomerTicketSummary;
  onResolveTicket?: (ticketId: string) => void;
}

