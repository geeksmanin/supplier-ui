import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { WhatsAppCreateGroupModalProps } from './WhatsAppCreateGroupModal.types';
import { WhatsAppCreateGroupModalMobile } from './WhatsAppCreateGroupModal.mobile';
import { WhatsAppCreateGroupModalDesktop } from './WhatsAppCreateGroupModal.desktop';

export const WhatsAppCreateGroupModal: React.FC<WhatsAppCreateGroupModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  if (isDesktop) {
    return <WhatsAppCreateGroupModalDesktop {...props} />;
  }
  return <WhatsAppCreateGroupModalMobile {...props} />;
};

export * from './WhatsAppCreateGroupModal.types';
export { WhatsAppCreateGroupModalMobile } from './WhatsAppCreateGroupModal.mobile';
export { WhatsAppCreateGroupModalDesktop } from './WhatsAppCreateGroupModal.desktop';
