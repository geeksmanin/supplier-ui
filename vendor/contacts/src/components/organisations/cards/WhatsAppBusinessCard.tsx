import React, { useCallback } from 'react';
import { useMediaQuery, useToast } from '@geeksman/core-ui';
import { WhatsAppBusinessCardProps } from './WhatsAppBusinessCard.types';
import { WhatsAppBusinessCardDesktop } from './WhatsAppBusinessCard.desktop';
import { WhatsAppBusinessCardMobile } from './WhatsAppBusinessCard.mobile';

export const WhatsAppBusinessCard: React.FC<WhatsAppBusinessCardProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { showToast } = useToast();
  const handleCopyNotify = useCallback(
    (label: string) => {
      if (props.onCopyNotify) {
        props.onCopyNotify(label);
      } else {
        showToast(`${label} copied to clipboard`, 'success');
      }
    },
    [props.onCopyNotify, showToast]
  );

  return isDesktop ? (
    <WhatsAppBusinessCardDesktop {...props} onCopyNotify={handleCopyNotify} />
  ) : (
    <WhatsAppBusinessCardMobile {...props} onCopyNotify={handleCopyNotify} />
  );
};
