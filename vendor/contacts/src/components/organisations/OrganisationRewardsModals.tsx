import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { OrganisationRewardsModalsDesktop } from './OrganisationRewardsModals.desktop';
import { OrganisationRewardsModalsMobile } from './OrganisationRewardsModals.mobile';
import type { UseOrganisationRewardsTabReturn } from './useOrganisationRewardsTab';

export const OrganisationRewardsModals: React.FC<{ state: UseOrganisationRewardsTabReturn }> = ({ state }) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  return isDesktop ? (
    <OrganisationRewardsModalsDesktop state={state} />
  ) : (
    <OrganisationRewardsModalsMobile state={state} />
  );
};
