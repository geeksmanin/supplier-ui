import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { ChatHubDesktop } from './ChatHub.desktop';
import { ChatHubMobile } from './ChatHub.mobile';
import { ChatHubProps } from './ChatHub.types';

export const ChatHub: React.FC<ChatHubProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? <ChatHubDesktop {...props} /> : <ChatHubMobile {...props} />;
};

export { ChatHubDesktop } from './ChatHub.desktop';
export { ChatHubMobile } from './ChatHub.mobile';
export * from './ChatHub.types';
