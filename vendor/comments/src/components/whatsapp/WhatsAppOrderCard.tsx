import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { WhatsAppOrderCardProps } from './WhatsAppOrderCard.types';
import { WhatsAppOrderCardMobile } from './WhatsAppOrderCard.mobile';
import { WhatsAppOrderCardDesktop } from './WhatsAppOrderCard.desktop';

export const WhatsAppOrderCard: React.FC<WhatsAppOrderCardProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  if (isDesktop) {
    return <WhatsAppOrderCardDesktop {...props} />;
  }
  return <WhatsAppOrderCardMobile {...props} />;
};

export * from './WhatsAppOrderCard.types';
export { WhatsAppOrderCardMobile } from './WhatsAppOrderCard.mobile';
export { WhatsAppOrderCardDesktop } from './WhatsAppOrderCard.desktop';
