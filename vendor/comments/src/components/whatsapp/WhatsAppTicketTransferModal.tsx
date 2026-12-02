import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { WhatsAppTicketTransferProps } from './WhatsAppTicketTransferModal.types';
import { WhatsAppTicketTransferModalDesktop } from './WhatsAppTicketTransferModal.desktop';
import { WhatsAppTicketTransferModalMobile } from './WhatsAppTicketTransferModal.mobile';

export const WhatsAppTicketTransferModal: React.FC<WhatsAppTicketTransferProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  if (isDesktop) {
    return <WhatsAppTicketTransferModalDesktop {...props} />;
  }
  return <WhatsAppTicketTransferModalMobile {...props} />;
};

export * from './WhatsAppTicketTransferModal.types';
export { WhatsAppTicketTransferModalMobile } from './WhatsAppTicketTransferModal.mobile';
export { WhatsAppTicketTransferModalDesktop } from './WhatsAppTicketTransferModal.desktop';
