import React from 'react';
import { OrganisationCreateDrawerDesktop } from './OrganisationCreateDrawer.desktop';
import { OrganisationCreateDrawerMobile } from './OrganisationCreateDrawer.mobile';
import { useOrganisationCreateDrawer } from './useOrganisationCreateDrawer';

interface OrganisationCreateDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newOrgId: string) => void;
}

/**
 * @deprecated OrganisationCreateDrawer is deprecated.
 * Use dedicated navigation to the canonical OrganisationFormPage (`/organisations/new`) instead.
 */
export const OrganisationCreateDrawer: React.FC<OrganisationCreateDrawerProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { isDesktop, childProps } = useOrganisationCreateDrawer(isOpen, onClose, onSuccess);

  return isDesktop ? (
    <OrganisationCreateDrawerDesktop {...childProps} />
  ) : (
    <OrganisationCreateDrawerMobile {...childProps} />
  );
};
