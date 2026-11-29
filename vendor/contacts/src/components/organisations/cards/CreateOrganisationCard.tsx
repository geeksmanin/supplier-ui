import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { CreateOrganisationCardDesktop } from './CreateOrganisationCard.desktop';
import { CreateOrganisationCardMobile } from './CreateOrganisationCard.mobile';
import type { CreateOrganisationCardProps } from './CreateOrganisationCard.types';

export type { CreateOrganisationCardProps };

export const CreateOrganisationCard: React.FC<CreateOrganisationCardProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? (
    <CreateOrganisationCardDesktop {...props} />
  ) : (
    <CreateOrganisationCardMobile {...props} />
  );
};

export default CreateOrganisationCard;

