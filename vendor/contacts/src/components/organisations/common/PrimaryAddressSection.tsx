import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { PrimaryAddressSectionProps } from './PrimaryAddressSection.types';
import { usePrimaryAddressSection } from './usePrimaryAddressSection';
import { PrimaryAddressSectionDesktop } from './PrimaryAddressSection.desktop';
import { PrimaryAddressSectionMobile } from './PrimaryAddressSection.mobile';

export const PrimaryAddressSection: React.FC<PrimaryAddressSectionProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const viewProps = usePrimaryAddressSection(props);

  if (isDesktop) {
    return <PrimaryAddressSectionDesktop {...viewProps} />;
  }
  return <PrimaryAddressSectionMobile {...viewProps} />;
};
