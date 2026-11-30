import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { ContactPersonsCardProps } from './types';
import { ContactPersonsCardDesktop } from './ContactPersonsCard.desktop';
import { ContactPersonsCardMobile } from './ContactPersonsCard.mobile';

export const ContactPersonsCard: React.FC<ContactPersonsCardProps> = (props) => {
  const isMobile = useMediaQuery('(max-width: 768px)');

  if (isMobile) {
    return <ContactPersonsCardMobile {...props} />;
  }

  return <ContactPersonsCardDesktop {...props} />;
};

export { ContactPersonsCardDesktop } from './ContactPersonsCard.desktop';
export { ContactPersonsCardMobile } from './ContactPersonsCard.mobile';
export type { ContactPersonsCardProps } from './types';
