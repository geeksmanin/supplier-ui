import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { PrimaryAddressSectionProps } from './PrimaryAddressSection.types';
import { PrimaryAddressSectionDesktop } from './PrimaryAddressSection.desktop';
import { PrimaryAddressSectionMobile } from './PrimaryAddressSection.mobile';

export const PrimaryAddressSection: React.FC<PrimaryAddressSectionProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return <PrimaryAddressSectionDesktop {...props} />;
  }
  return <PrimaryAddressSectionMobile {...props} />;
};
