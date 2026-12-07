import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { WarehouseHubDesktop } from './WarehouseHub.desktop';
import { WarehouseHubMobile } from './WarehouseHub.mobile';

export const WarehouseHub: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  return isDesktop ? <WarehouseHubDesktop /> : <WarehouseHubMobile />;
};
