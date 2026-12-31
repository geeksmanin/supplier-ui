import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useWarehouseHub } from '../hooks/useWarehouseHub';
import { WarehouseHubDesktop } from './WarehouseHub.desktop';
import { WarehouseHubMobile } from './WarehouseHub.mobile';

export const WarehouseHub: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const hubProps = useWarehouseHub(isDesktop ? 5 : 4);

  return isDesktop ? (
    <WarehouseHubDesktop {...hubProps} />
  ) : (
    <WarehouseHubMobile {...hubProps} />
  );
};
