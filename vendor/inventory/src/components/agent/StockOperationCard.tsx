import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { StockOperationCardProps } from './StockOperationCard.types';
import { StockOperationCardDesktop } from './StockOperationCard.desktop';
import { StockOperationCardMobile } from './StockOperationCard.mobile';
import { useStockOperationCard } from '../../hooks/useStockOperationCard';

export * from './StockOperationCard.types';

export const StockOperationCard: React.FC<StockOperationCardProps> = (props) => {
  const isMobile = useMediaQuery('(max-width: 768px)');
  const state = useStockOperationCard({ ...props, isMobile });

  if (isMobile) {
    return <StockOperationCardMobile {...props} {...state} />;
  }

  return <StockOperationCardDesktop {...props} {...state} />;
};
