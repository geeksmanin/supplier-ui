import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { ContactPersonsCardProps } from './types';
import { useContactPersonsCard } from './useContactPersonsCard';
import { ContactPersonsCardDesktop } from './ContactPersonsCard.desktop';
import { ContactPersonsCardMobile } from './ContactPersonsCard.mobile';

export const ContactPersonsCard: React.FC<ContactPersonsCardProps> = (props) => {
  const isMobile = useIsMobile();
  const viewProps = useContactPersonsCard(props);

  if (isMobile) {
    return <ContactPersonsCardMobile {...viewProps} />;
  }
  return <ContactPersonsCardDesktop {...viewProps} />;
};

export { ContactPersonsCardDesktop } from './ContactPersonsCard.desktop';
export { ContactPersonsCardMobile } from './ContactPersonsCard.mobile';
export type { ContactPersonsCardProps } from './types';
