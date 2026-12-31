import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { OrganisationContactDrawerDesktop } from './OrganisationContactDrawer.desktop';
import { OrganisationContactDrawerMobile } from './OrganisationContactDrawer.mobile';
import type { OrganisationContactDrawerProps } from './OrganisationContactDrawer.types';

export type { OrganisationContactDrawerProps };

export const OrganisationContactDrawer: React.FC<OrganisationContactDrawerProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  return isDesktop ? (
    <OrganisationContactDrawerDesktop {...props} />
  ) : (
    <OrganisationContactDrawerMobile {...props} />
  );
};
