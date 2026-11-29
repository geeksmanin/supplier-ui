import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { StockOperationCardProps } from './StockOperationCard.types';
import { StockOperationCardDesktop } from './StockOperationCard.desktop';
import { StockOperationCardMobile } from './StockOperationCard.mobile';

export * from './StockOperationCard.types';

export const StockOperationCard: React.FC<StockOperationCardProps> = (props) => {
  const isMobile = useMediaQuery('(max-width: 768px)');

  if (isMobile) {
    return <StockOperationCardMobile {...props} />;
  }

  return <StockOperationCardDesktop {...props} />;
};
