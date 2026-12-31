import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { BusinessOverviewCardProps } from './types';
import { useBusinessOverviewCard } from './useBusinessOverviewCard';
import { BusinessOverviewCardDesktopView } from './BusinessOverviewCard.desktop';
import { BusinessOverviewCardMobileView } from './BusinessOverviewCard.mobile';

export const BusinessOverviewCardDesktop: React.FC<BusinessOverviewCardProps> = (props) => {
  const state = useBusinessOverviewCard(props);
  return <BusinessOverviewCardDesktopView {...props} state={state} />;
};

export const BusinessOverviewCardMobile: React.FC<BusinessOverviewCardProps> = (props) => {
  const state = useBusinessOverviewCard(props);
  return <BusinessOverviewCardMobileView {...props} state={state} />;
};

export const BusinessOverviewCard: React.FC<BusinessOverviewCardProps> = (props) => {
  const isMobile = useMediaQuery('(max-width: 768px)');
  return isMobile ? <BusinessOverviewCardMobile {...props} /> : <BusinessOverviewCardDesktop {...props} />;
};

export type { BusinessOverviewCardProps } from './types';
