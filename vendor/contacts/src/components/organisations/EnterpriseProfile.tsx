import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useEnterpriseProfile } from './useEnterpriseProfile';
import { EnterpriseProfileDesktop } from './EnterpriseProfile.desktop';
import { EnterpriseProfileMobile } from './EnterpriseProfile.mobile';

export type { ProfileAddress, ProfileDocument, EnterpriseProfileData } from './EnterpriseProfile.types';

export const EnterpriseProfile: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const state = useEnterpriseProfile();

  return isDesktop ? (
    <EnterpriseProfileDesktop {...state} />
  ) : (
    <EnterpriseProfileMobile {...state} />
  );
};
