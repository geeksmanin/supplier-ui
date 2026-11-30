import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { ChatPanelMediaPreviewModalProps } from './ChatPanelMediaPreviewModal.types';
import { ChatPanelMediaPreviewModalDesktop } from './ChatPanelMediaPreviewModal.desktop';
import { ChatPanelMediaPreviewModalMobile } from './ChatPanelMediaPreviewModal.mobile';

export * from './ChatPanelMediaPreviewModal.types';

export const ChatPanelMediaPreviewModal: React.FC<ChatPanelMediaPreviewModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? (
    <ChatPanelMediaPreviewModalDesktop {...props} />
  ) : (
    <ChatPanelMediaPreviewModalMobile {...props} />
  );
};

export { ChatPanelMediaPreviewModalDesktop, ChatPanelMediaPreviewModalMobile };
