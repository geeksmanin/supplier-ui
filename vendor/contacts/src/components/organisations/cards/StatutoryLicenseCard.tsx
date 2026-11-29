import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { StatutoryLicenseCardProps } from './types';
import { StatutoryLicenseCardDesktop } from './StatutoryLicenseCard.desktop';
import { StatutoryLicenseCardMobile } from './StatutoryLicenseCard.mobile';

export const StatutoryLicenseCard: React.FC<StatutoryLicenseCardProps> = (props) => {
  const isMobile = useMediaQuery('(max-width: 768px)');

  if (isMobile) {
    return <StatutoryLicenseCardMobile {...props} />;
  }

  return <StatutoryLicenseCardDesktop {...props} />;
};

export { StatutoryLicenseCardDesktop } from './StatutoryLicenseCard.desktop';
export { StatutoryLicenseCardMobile } from './StatutoryLicenseCard.mobile';
export type { StatutoryLicenseCardProps } from './types';
