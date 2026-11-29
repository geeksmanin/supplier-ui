import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { WhatsAppMessageProps } from './WhatsAppMessageBubble.types';
import { WhatsAppMessageBubbleMobile } from './WhatsAppMessageBubble.mobile';
import { WhatsAppMessageBubbleDesktop } from './WhatsAppMessageBubble.desktop';

export const WhatsAppMessageBubble: React.FC<WhatsAppMessageProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  if (isDesktop) {
    return <WhatsAppMessageBubbleDesktop {...props} />;
  }
  return <WhatsAppMessageBubbleMobile {...props} />;
};

export * from './WhatsAppMessageBubble.types';
export { WhatsAppMessageBubbleMobile } from './WhatsAppMessageBubble.mobile';
export { WhatsAppMessageBubbleDesktop } from './WhatsAppMessageBubble.desktop';
