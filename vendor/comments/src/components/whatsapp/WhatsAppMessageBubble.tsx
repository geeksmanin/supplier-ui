import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { WhatsAppMessageProps } from './WhatsAppMessageBubble.types';
import { WhatsAppMessageBubbleMobile } from './WhatsAppMessageBubble.mobile';
import { WhatsAppMessageBubbleDesktop } from './WhatsAppMessageBubble.desktop';
import { useMessageBubbleMedia } from './useMessageBubbleMedia';

export const WhatsAppMessageBubble: React.FC<WhatsAppMessageProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const mediaState = useMessageBubbleMedia(props);

  if (isDesktop) {
    return <WhatsAppMessageBubbleDesktop {...props} mediaState={mediaState} />;
  }
  return <WhatsAppMessageBubbleMobile {...props} mediaState={mediaState} />;
};

export * from './WhatsAppMessageBubble.types';
export { WhatsAppMessageBubbleMobile } from './WhatsAppMessageBubble.mobile';
export { WhatsAppMessageBubbleDesktop } from './WhatsAppMessageBubble.desktop';
