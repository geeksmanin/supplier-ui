import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useInventoryOrderList } from '../hooks/useInventoryOrderList';
import { InventoryOrderListDesktop } from './InventoryOrderList.desktop';
import { InventoryOrderListMobile } from './InventoryOrderList.mobile';

export const InventoryOrderList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { sharedProps } = useInventoryOrderList();
  return isDesktop ? (
    <InventoryOrderListDesktop {...(sharedProps as any)} isDesktop={true} />
  ) : (
    <InventoryOrderListMobile {...(sharedProps as any)} isDesktop={false} />
  );
};
