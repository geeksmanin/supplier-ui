import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { usePutaway } from '../hooks/usePutaway';
import { PutawayPageDesktop } from './PutawayPage.desktop';
import { PutawayPageMobile } from './PutawayPage.mobile';

export const PutawayPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const props = usePutaway();

  return isDesktop ? <PutawayPageDesktop {...props} /> : <PutawayPageMobile {...props} />;
};

export default PutawayPage;
