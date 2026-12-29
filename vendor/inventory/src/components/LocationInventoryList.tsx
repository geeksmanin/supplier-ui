import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useLocationInventoryList } from '../hooks/useLocationInventoryList';
import { LocationInventoryListDesktop } from './LocationInventoryList.desktop';
import { LocationInventoryListMobile } from './LocationInventoryList.mobile';

export const LocationInventoryList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const props = useLocationInventoryList();
  return isDesktop ? <LocationInventoryListDesktop {...props} /> : <LocationInventoryListMobile {...props} />;
};
