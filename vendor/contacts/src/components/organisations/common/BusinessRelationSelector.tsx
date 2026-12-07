import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { BusinessRelationSelectorProps } from './BusinessRelationSelector.types';
import { BusinessRelationSelectorDesktop } from './BusinessRelationSelector.desktop';
import { BusinessRelationSelectorMobile } from './BusinessRelationSelector.mobile';

export const BusinessRelationSelector: React.FC<BusinessRelationSelectorProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return <BusinessRelationSelectorDesktop {...props} />;
  }
  return <BusinessRelationSelectorMobile {...props} />;
};
