import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { BusinessOverviewCardProps } from './types';
import { BusinessOverviewCardDesktop } from './BusinessOverviewCard.desktop';
import { BusinessOverviewCardMobile } from './BusinessOverviewCard.mobile';

export const BusinessOverviewCard: React.FC<BusinessOverviewCardProps> = (props) => {
  const isMobile = useMediaQuery('(max-width: 768px)');

  if (isMobile) {
    return <BusinessOverviewCardMobile {...props} />;
  }

  return <BusinessOverviewCardDesktop {...props} />;
};

export { BusinessOverviewCardDesktop } from './BusinessOverviewCard.desktop';
export { BusinessOverviewCardMobile } from './BusinessOverviewCard.mobile';
export type { BusinessOverviewCardProps } from './types';
