import React from 'react';
import '../agents/task';
import { useMediaQuery } from '@geeksman/core-ui';
import { InitialSyncModal } from '../components/InitialSyncModal';
import { HomeMobile } from './Home.mobile';
import { HomeDesktop } from './Home.desktop';
import {
  useHomeState,
  staffDirectoryMap,
  mapTicketToChannelItem,
  mapCachedToChannelItem,
} from './useHomeState';

export { staffDirectoryMap, mapTicketToChannelItem, mapCachedToChannelItem };

export const Home: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { isInitialSyncing, ...props } = useHomeState(isDesktop);

  return (
    <>
      <InitialSyncModal isOpen={isInitialSyncing} />
      {isDesktop ? <HomeDesktop {...props} /> : <HomeMobile {...props} />}
    </>
  );
};
