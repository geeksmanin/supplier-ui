import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { OrganisationIdentitySectionProps } from './OrganisationIdentitySection.types';
import { OrganisationIdentitySectionDesktop } from './OrganisationIdentitySection.desktop';
import { OrganisationIdentitySectionMobile } from './OrganisationIdentitySection.mobile';

export const OrganisationIdentitySection: React.FC<OrganisationIdentitySectionProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return <OrganisationIdentitySectionDesktop {...props} />;
  }
  return <OrganisationIdentitySectionMobile {...props} />;
};
