import React from 'react';
import { CustomerTicketSummary, TicketChatMessage } from '../../../types/customerSupport';

export interface TicketChatRoomProps {
  ticket: CustomerTicketSummary;
  messages: TicketChatMessage[];
  loadingMessages: boolean;
  onSendMessage: (body: string, images?: string[]) => Promise<void>;
  onResolveTicket: (ticketId: string) => Promise<void>;
  onCreateFollowUp?: (ticket: CustomerTicketSummary) => void;
  onBack?: () => void;
  onToggleSidebar?: () => void;
  isSidebarCollapsed?: boolean;
  onRefresh?: () => void;
  hideHeader?: boolean;
}

export interface TicketChatRoomViewProps {
  ticket: CustomerTicketSummary;
  messages: TicketChatMessage[];
  inputText: string;
  setInputText: (text: string) => void;
  isSending: boolean;
  messagesEndRef: React.RefObject<HTMLDivElement>;
  handleSend: (e?: React.FormEvent) => void;
  onResolveTicket: (ticketId: string) => void;
  onCreateFollowUp?: (ticket: CustomerTicketSummary) => void;
  onBack?: () => void;
  onToggleSidebar?: () => void;
  isSidebarCollapsed?: boolean;
  onRefresh?: () => void;
  hideHeader?: boolean;
}
