import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { ContactPersonsCardProps } from '../../cards/types';
import { useCustomerTeamContactsCard } from './useCustomerTeamContactsCard';
import { CustomerTeamContactsCardDesktop } from './CustomerTeamContactsCard.desktop';
import { CustomerTeamContactsCardMobile } from './CustomerTeamContactsCard.mobile';

export const CustomerTeamContactsCard: React.FC<ContactPersonsCardProps> = (props) => {
  const isMobile = useIsMobile();
  const viewProps = useCustomerTeamContactsCard(props);

  if (isMobile) {
    return <CustomerTeamContactsCardMobile {...viewProps} />;
  }
  return <CustomerTeamContactsCardDesktop {...viewProps} />;
};

