import React from 'react';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { SamwadAppLoaderDesktop, type SamwadAppLoaderProps } from './SamwadAppLoader.desktop';
import { SamwadAppLoaderMobile } from './SamwadAppLoader.mobile';

export type { SamwadAppLoaderProps };

export const SamwadAppLoader: React.FC<SamwadAppLoaderProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? <SamwadAppLoaderDesktop {...props} /> : <SamwadAppLoaderMobile {...props} />;
};
