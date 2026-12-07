import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { ChatPanelDesktop } from './ChatPanel.desktop';
import { ChatPanelMobile } from './ChatPanel.mobile';
import { ChatPanelProps } from './ChatPanel.types';

export const ChatPanel: React.FC<ChatPanelProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? <ChatPanelDesktop {...props} /> : <ChatPanelMobile {...props} />;
};

export { ChatPanelDesktop } from './ChatPanel.desktop';
export { ChatPanelMobile } from './ChatPanel.mobile';
export * from './ChatPanel.types';

