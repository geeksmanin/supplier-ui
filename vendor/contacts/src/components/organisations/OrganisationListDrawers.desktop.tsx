import React from 'react';
import { OrganisationContactDrawer } from './OrganisationContactDrawer';
import { OrganisationMetaDrawers } from './OrganisationMetaDrawers';
import type { OrganisationListDrawersViewProps } from './OrganisationListDrawers.types';

export const OrganisationListDrawersDesktop: React.FC<OrganisationListDrawersViewProps> = (props) => (
  <>
    <OrganisationContactDrawer {...props} />
    <OrganisationMetaDrawers {...props} />
  </>
);
