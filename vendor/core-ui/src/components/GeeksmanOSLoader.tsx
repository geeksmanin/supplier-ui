import React from 'react';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { GeeksmanOSLoaderDesktop, type GeeksmanOSLoaderProps } from './GeeksmanOSLoader.desktop';
import { GeeksmanOSLoaderMobile } from './GeeksmanOSLoader.mobile';

export type { GeeksmanOSLoaderProps };

export const GeeksmanOSLoader: React.FC<GeeksmanOSLoaderProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? <GeeksmanOSLoaderDesktop {...props} /> : <GeeksmanOSLoaderMobile {...props} />;
};
