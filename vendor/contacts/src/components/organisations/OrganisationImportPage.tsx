import React from 'react';
import { OrganisationImportPageDesktop } from './OrganisationImportPage.desktop';
import { OrganisationImportPageMobile } from './OrganisationImportPage.mobile';
import {
  useOrganisationImportPage,
  DuplicateRecordItem,
  OrganisationImportPageProps,
} from './useOrganisationImportPage';

export type { DuplicateRecordItem, OrganisationImportPageProps };

export const OrganisationImportPage: React.FC<OrganisationImportPageProps> = (props) => {
  const { isMobile, commonProps } = useOrganisationImportPage(props);
  return isMobile ? (
    <OrganisationImportPageMobile {...commonProps} />
  ) : (
    <OrganisationImportPageDesktop {...commonProps} />
  );
};
