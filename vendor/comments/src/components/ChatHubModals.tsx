import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { ChatChannel } from './ChatHub.types';
import { ChatHubModalsDesktop } from './ChatHubModals.desktop';
import { ChatHubModalsMobile } from './ChatHubModals.mobile';

export interface ChatHubModalsProps {
  activeChannel?: ChatChannel;
  showClearConfirmModal: boolean;
  setShowClearConfirmModal: (show: boolean) => void;
  handleClearChatHistory: () => Promise<void>;
  showDeleteConfirmModal: boolean;
  setShowDeleteConfirmModal: (show: boolean) => void;
  handleDeleteChatRoom: () => Promise<void>;
  adminActionModal: 'clear_all' | 'delete_all' | null;
  setAdminActionModal: (action: 'clear_all' | 'delete_all' | null) => void;
  handleAdminClearAll: () => Promise<void>;
  handleAdminDeleteAll: () => Promise<void>;
  actionLoading: boolean;
  actionNotice: string | null;
  activeToast: { senderName: string; content: string } | null;
  setActiveToast: (toast: { senderName: string; content: string } | null) => void;
}

export const ChatHubModals: React.FC<ChatHubModalsProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  if (isDesktop) {
    return <ChatHubModalsDesktop {...props} />;
  }
  return <ChatHubModalsMobile {...props} />;
};
