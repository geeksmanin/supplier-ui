import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { LinkedContactsSectionProps } from './LinkedContactsSection.types';
import { LinkedContactsSectionDesktop } from './LinkedContactsSection.desktop';
import { LinkedContactsSectionMobile } from './LinkedContactsSection.mobile';

export const LinkedContactsSection: React.FC<LinkedContactsSectionProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return <LinkedContactsSectionDesktop {...props} />;
  }

  return <LinkedContactsSectionMobile {...props} />;
};

export * from './LinkedContactsSection.types';
export * from './LinkedContactsSection.desktop';
export * from './LinkedContactsSection.mobile';
