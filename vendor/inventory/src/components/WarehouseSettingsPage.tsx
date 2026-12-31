import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useWarehouseSettings } from '../hooks/useWarehouseSettings';
import { WarehouseSettingsPageDesktop } from './WarehouseSettingsPage.desktop';
import { WarehouseSettingsPageMobile } from './WarehouseSettingsPage.mobile';

export const WarehouseSettingsPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const commonProps = useWarehouseSettings();

  return isDesktop ? (
    <WarehouseSettingsPageDesktop {...commonProps} />
  ) : (
    <WarehouseSettingsPageMobile {...commonProps} />
  );
};
