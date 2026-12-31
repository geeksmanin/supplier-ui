import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { CreateOrganisationCardDesktop } from './CreateOrganisationCard.desktop';
import { CreateOrganisationCardMobile } from './CreateOrganisationCard.mobile';
import type { CreateOrganisationCardProps } from './CreateOrganisationCard.types';
import { useOrganisationFormCard } from '../hooks/useOrganisationFormCard';

export type { CreateOrganisationCardProps };

export const CreateOrganisationCard: React.FC<CreateOrganisationCardProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const form = useOrganisationFormCard(props);
  return isDesktop ? (
    <CreateOrganisationCardDesktop {...props} form={form} />
  ) : (
    <CreateOrganisationCardMobile {...props} form={form} />
  );
};

export default CreateOrganisationCard;

