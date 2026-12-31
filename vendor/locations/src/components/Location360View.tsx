import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useLocation360 } from '../hooks/useLocation360';
import { Location360ViewDesktop } from './Location360View.desktop';
import { Location360ViewMobile } from './Location360View.mobile';

export const Location360View: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const viewProps = useLocation360();

  return isDesktop ? <Location360ViewDesktop {...viewProps} /> : <Location360ViewMobile {...viewProps} />;
};

export default Location360View;
