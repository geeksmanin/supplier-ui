import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useTenantSettings } from '../../hooks/useTenantSettings';
import { TenantSettingsDesktop } from './TenantSettings.desktop';
import { TenantSettingsMobile } from './TenantSettings.mobile';

export const TenantSettings: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const viewProps = useTenantSettings();

  return isDesktop ? (
    <TenantSettingsDesktop {...viewProps} />
  ) : (
    <TenantSettingsMobile {...viewProps} />
  );
};
