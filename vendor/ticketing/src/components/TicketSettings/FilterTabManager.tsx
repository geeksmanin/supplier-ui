import React from 'react';
import { FilterTabManagerDesktop } from './FilterTabManager.desktop';
import { FilterTabManagerMobile } from './FilterTabManager.mobile';
import { useFilterTabManager } from './useFilterTabManager';

export const FilterTabManager: React.FC = () => {
  const { isDesktop, props } = useFilterTabManager();

  return isDesktop ? (
    <FilterTabManagerDesktop {...props} />
  ) : (
    <FilterTabManagerMobile {...props} />
  );
};
