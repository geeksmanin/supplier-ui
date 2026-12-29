import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useHubInventoryList } from '../hooks/useHubInventoryList';
import { HubInventoryListDesktop } from './HubInventoryList.desktop';
import { HubInventoryListMobile } from './HubInventoryList.mobile';

export const HubInventoryList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const props = useHubInventoryList();
  return isDesktop ? <HubInventoryListDesktop {...props} /> : <HubInventoryListMobile {...props} />;
};
