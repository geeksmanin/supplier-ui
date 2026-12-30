import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { LinkedContactsSectionProps } from './LinkedContactsSection.types';
import { useLinkedContactsSection } from './useLinkedContactsSection';
import { LinkedContactsSectionDesktop } from './LinkedContactsSection.desktop';
import { LinkedContactsSectionMobile } from './LinkedContactsSection.mobile';

export const LinkedContactsSection: React.FC<LinkedContactsSectionProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const viewProps = useLinkedContactsSection(props);

  if (isDesktop) {
    return <LinkedContactsSectionDesktop {...viewProps} />;
  }

  return <LinkedContactsSectionMobile {...viewProps} />;
};

export * from './LinkedContactsSection.types';
export * from './useLinkedContactsSection';
export * from './LinkedContactsSection.desktop';
export * from './LinkedContactsSection.mobile';
