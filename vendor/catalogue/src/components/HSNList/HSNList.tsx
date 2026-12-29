import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useHSNList } from '../../hooks/useHSNList';
import { HSNListDesktop } from './HSNList.desktop';
import { HSNListMobile } from './HSNList.mobile';

export const HSNList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const props = useHSNList();

  return isDesktop ? <HSNListDesktop {...props} /> : <HSNListMobile {...props} />;
};
