import React from 'react';
import { CustomerTicketSummary, CustomerTicketStatus } from '../../../types/customerSupport';

export interface TicketListSidebarProps {
  tickets: CustomerTicketSummary[];
  loading: boolean;
  activeView: 'COMMON_CHAT' | 'TICKET_CHAT';
  activeTicketId: string | null;
  onSelectCommonChat: () => void;
  onSelectTicket: (ticketId: string) => void;
  onOpenCreateCard: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  statusFilter: 'ALL' | CustomerTicketStatus;
  onStatusFilterChange: (s: 'ALL' | CustomerTicketStatus) => void;
  onRefresh: () => void;
  hasMore?: boolean;
  onLoadMore?: () => void;
  loadingMore?: boolean;
  totalCount?: number;
  onBack?: () => void;
  style?: React.CSSProperties;
}

