import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useSalesSettings } from '../../hooks/useSalesSettings';
import { SalesSettingsDesktop } from './SalesSettings.desktop';
import { SalesSettingsMobile } from './SalesSettings.mobile';

export const SalesSettings: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const props = useSalesSettings();

  return isDesktop ? <SalesSettingsDesktop {...props} /> : <SalesSettingsMobile {...props} />;
};
