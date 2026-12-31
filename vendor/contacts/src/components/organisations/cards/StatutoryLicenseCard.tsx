import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { StatutoryLicenseCardProps } from './types';
import { useStatutoryLicenseCard } from './useStatutoryLicenseCard';
import { StatutoryLicenseCardDesktopView } from './StatutoryLicenseCard.desktop';
import { StatutoryLicenseCardMobileView } from './StatutoryLicenseCard.mobile';

export const StatutoryLicenseCardDesktop: React.FC<StatutoryLicenseCardProps> = (props) => {
  const state = useStatutoryLicenseCard(props);
  return <StatutoryLicenseCardDesktopView {...props} state={state} />;
};

export const StatutoryLicenseCardMobile: React.FC<StatutoryLicenseCardProps> = (props) => {
  const state = useStatutoryLicenseCard(props);
  return <StatutoryLicenseCardMobileView {...props} state={state} />;
};

export const StatutoryLicenseCard: React.FC<StatutoryLicenseCardProps> = (props) => {
  const isMobile = useMediaQuery('(max-width: 768px)');
  return isMobile ? <StatutoryLicenseCardMobile {...props} /> : <StatutoryLicenseCardDesktop {...props} />;
};

export type { StatutoryLicenseCardProps } from './types';
