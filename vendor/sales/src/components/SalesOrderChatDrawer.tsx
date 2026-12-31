import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { SalesOrder } from './SalesOrderList';
import { useSalesOrderChatDrawer } from '../hooks/useSalesOrderChatDrawer';
import { SalesOrderChatDrawerDesktop } from './SalesOrderChatDrawer.desktop';
import { SalesOrderChatDrawerMobile } from './SalesOrderChatDrawer.mobile';

export interface SalesOrderChatDrawerProps {
  order: SalesOrder | null;
  isOpen: boolean;
  onClose: () => void;
  currentUserId?: string;
}

export const SalesOrderChatDrawer: React.FC<SalesOrderChatDrawerProps> = ({
  order,
  isOpen,
  onClose,
  currentUserId = 'staff_user',
}) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const {
    activeOrder,
    linkedTicket,
    targetEntityName,
    targetChannelId,
    fetchCommentsForDrawer,
    handleSendMessage,
  } = useSalesOrderChatDrawer(order, isOpen);

  if (!isOpen || !activeOrder) {
    return null;
  }

  const viewProps = {
    activeOrder,
    linkedTicket,
    currentUserId,
    targetEntityName,
    targetChannelId,
    onClose,
    fetchCommentsForDrawer,
    onSendMessage: handleSendMessage,
  };

  return isDesktop ? (
    <SalesOrderChatDrawerDesktop {...viewProps} />
  ) : (
    <SalesOrderChatDrawerMobile {...viewProps} />
  );
};
