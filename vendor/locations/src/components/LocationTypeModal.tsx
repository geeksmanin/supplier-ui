import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { LocationTypeModalDesktop } from './LocationTypeModal.desktop';
import { LocationTypeModalMobile } from './LocationTypeModal.mobile';
import type { LocationTypeModalProps } from './LocationTypeModal.types';

export const LocationTypeModal: React.FC<LocationTypeModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? <LocationTypeModalDesktop {...props} /> : <LocationTypeModalMobile {...props} />;
};
