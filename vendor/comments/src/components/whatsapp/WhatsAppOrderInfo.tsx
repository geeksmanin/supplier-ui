import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { WhatsAppOrderInfoProps } from './WhatsAppOrderInfo.types';
import { WhatsAppOrderInfoMobile } from './WhatsAppOrderInfo.mobile';
import { WhatsAppOrderInfoDesktop } from './WhatsAppOrderInfo.desktop';

export const WhatsAppOrderInfo: React.FC<WhatsAppOrderInfoProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? (
    <WhatsAppOrderInfoDesktop {...props} />
  ) : (
    <WhatsAppOrderInfoMobile {...props} />
  );
};

export { WhatsAppOrderInfoMobile } from './WhatsAppOrderInfo.mobile';
export { WhatsAppOrderInfoDesktop } from './WhatsAppOrderInfo.desktop';
export type { WhatsAppOrderInfoProps } from './WhatsAppOrderInfo.types';
