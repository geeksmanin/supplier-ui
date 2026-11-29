import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useTenantsList } from '../../hooks/useTenantsList';
import { TenantsListDesktop } from './TenantsList.desktop';
import { TenantsListMobile } from './TenantsList.mobile';

export const TenantsList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const viewProps = useTenantsList();

  return isDesktop ? (
    <TenantsListDesktop {...viewProps} />
  ) : (
    <TenantsListMobile {...viewProps} />
  );
};
