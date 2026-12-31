import React from 'react';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { GalaxyLoaderDesktop, type GalaxyLoaderProps } from './GalaxyLoader.desktop';
import { GalaxyLoaderMobile } from './GalaxyLoader.mobile';

export type { GalaxyLoaderProps };

export const GalaxyLoader: React.FC<GalaxyLoaderProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? <GalaxyLoaderDesktop {...props} /> : <GalaxyLoaderMobile {...props} />;
};
