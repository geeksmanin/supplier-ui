import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { LiveStockBreakdownModalProps } from './LiveStockBreakdownModal.types';
import { LiveStockBreakdownModalDesktop } from './LiveStockBreakdownModal.desktop';
import { LiveStockBreakdownModalMobile } from './LiveStockBreakdownModal.mobile';

export const LiveStockBreakdownModal: React.FC<LiveStockBreakdownModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? (
    <LiveStockBreakdownModalDesktop {...props} />
  ) : (
    <LiveStockBreakdownModalMobile {...props} />
  );
};

export * from './LiveStockBreakdownModal.types';
