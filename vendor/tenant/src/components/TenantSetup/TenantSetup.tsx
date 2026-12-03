import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useTenantOnboarding } from '../../hooks/useTenantOnboarding';
import { TenantSetupDesktop } from './TenantSetup.desktop';
import { TenantSetupMobile } from './TenantSetup.mobile';

export const TenantSetup: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const onboarding = useTenantOnboarding();

  return isDesktop ? (
    <TenantSetupDesktop {...onboarding} />
  ) : (
    <TenantSetupMobile {...onboarding} />
  );
};
