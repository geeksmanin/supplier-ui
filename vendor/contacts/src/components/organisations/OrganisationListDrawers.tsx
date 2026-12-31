import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useOrganisationListDrawers } from './useOrganisationListDrawers';
import { OrganisationListDrawersDesktop } from './OrganisationListDrawers.desktop';
import { OrganisationListDrawersMobile } from './OrganisationListDrawers.mobile';
import type { OrganisationListDrawersProps } from './OrganisationListDrawers.types';

export const OrganisationListDrawers: React.FC<OrganisationListDrawersProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { handleIssueLicenseSubmit, handleMasterCreateSubmit } = useOrganisationListDrawers(props);

  const viewProps = {
    ...props,
    handleIssueLicenseSubmit,
    handleMasterCreateSubmit,
  };

  return isDesktop ? (
    <OrganisationListDrawersDesktop {...viewProps} />
  ) : (
    <OrganisationListDrawersMobile {...viewProps} />
  );
};
