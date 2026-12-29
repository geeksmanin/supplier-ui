import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useOrganisationList } from '../../hooks/useOrganisationList';
import { OrganisationListDesktop } from './OrganisationList.desktop';
import { OrganisationListMobile } from './OrganisationList.mobile';
import { OrganisationDeleteConfirm } from './OrganisationDeleteConfirm';

export type { OrganisationListProps } from './OrganisationList.types';

export const OrganisationList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { props, deleteOrgModal, setDeleteOrgModal, executeDeleteOrg } = useOrganisationList();

  return (
    <>
      {isDesktop ? <OrganisationListDesktop {...props} /> : <OrganisationListMobile {...props} />}
      <OrganisationDeleteConfirm
        deleteOrgModal={deleteOrgModal}
        setDeleteOrgModal={setDeleteOrgModal}
        executeDeleteOrg={executeDeleteOrg}
      />
    </>
  );
};
