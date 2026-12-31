import React from 'react';
import { SupportLevelManagerDesktop } from './SupportLevelManager.desktop';
import { SupportLevelManagerMobile } from './SupportLevelManager.mobile';
import { useSupportLevelManager } from './useSupportLevelManager';

export const SupportLevelManager: React.FC = () => {
  const { isDesktop, props } = useSupportLevelManager();

  return isDesktop ? (
    <SupportLevelManagerDesktop {...props} />
  ) : (
    <SupportLevelManagerMobile {...props} />
  );
};
