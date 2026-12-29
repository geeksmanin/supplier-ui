import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useHSNList } from '../../hooks/useHSNList';
import { HSNListDesktop } from './HSNList.desktop';
import { HSNListMobile } from './HSNList.mobile';

export const HSNList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { mobileProps, desktopProps } = useHSNList();
  return isDesktop ? <HSNListDesktop {...desktopProps} /> : <HSNListMobile {...mobileProps} />;
};
