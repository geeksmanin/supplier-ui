import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useOrganisationRewardsTab } from './useOrganisationRewardsTab';
import { OrganisationRewardsTabDesktop } from './OrganisationRewardsTab.desktop';
import { OrganisationRewardsTabMobile } from './OrganisationRewardsTab.mobile';
import type { OrganisationRewardsTabProps } from './OrganisationRewardsTab.types';

export type { OrganisationRewardsTabProps };

export const OrganisationRewardsTab: React.FC<OrganisationRewardsTabProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const state = useOrganisationRewardsTab(props);

  return isDesktop ? (
    <OrganisationRewardsTabDesktop state={state} />
  ) : (
    <OrganisationRewardsTabMobile state={state} />
  );
};
