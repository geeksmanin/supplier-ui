import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useQueryTypeManager } from './useQueryTypeManager';
import { QueryTypeManagerDesktop } from './QueryTypeManager.desktop';
import { QueryTypeManagerMobile } from './QueryTypeManager.mobile';

export const QueryTypeManager: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const props = useQueryTypeManager();

  return isDesktop ? (
    <QueryTypeManagerDesktop {...props} />
  ) : (
    <QueryTypeManagerMobile {...props} />
  );
};
