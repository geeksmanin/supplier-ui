import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { TicketChatRoomProps, TicketChatRoomViewProps } from './TicketChatRoom.types';
import { useTicketChatRoom } from '../hooks/useTicketChatRoom';
import { TicketChatRoomDesktop } from './TicketChatRoom.desktop';
import { TicketChatRoomMobile } from './TicketChatRoom.mobile';

export * from './TicketChatRoom.types';

export const TicketChatRoom: React.FC<TicketChatRoomProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { inputText, setInputText, isSending, messagesEndRef, handleSend } = useTicketChatRoom({
    ticket: props.ticket,
    messages: props.messages,
    onSendMessage: (text) => props.onSendMessage(text),
    onResolveTicket: () => props.onResolveTicket(props.ticket.id),
  });

  const viewProps: TicketChatRoomViewProps = {
    ticket: props.ticket,
    messages: props.messages,
    inputText,
    setInputText,
    isSending,
    messagesEndRef,
    handleSend,
    onResolveTicket: props.onResolveTicket,
    onCreateFollowUp: props.onCreateFollowUp,
    onBack: props.onBack,
    onToggleSidebar: props.onToggleSidebar,
    isSidebarCollapsed: props.isSidebarCollapsed,
    onRefresh: props.onRefresh,
    hideHeader: props.hideHeader,
  };

  return isDesktop ? <TicketChatRoomDesktop {...viewProps} /> : <TicketChatRoomMobile {...viewProps} />;
};
