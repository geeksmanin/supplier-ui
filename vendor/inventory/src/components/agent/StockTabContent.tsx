import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { StockTabContentProps } from './StockTabContent.types';
import { useStockTabContent } from './useStockTabContent';
import { StockTabContentDesktop } from './StockTabContent.desktop';
import { StockTabContentMobile } from './StockTabContent.mobile';

export const StockTabContent: React.FC<StockTabContentProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const viewProps = useStockTabContent(props);
  return isDesktop ? <StockTabContentDesktop {...viewProps} leftHeader={props.leftHeader} /> : <StockTabContentMobile {...viewProps} />;
};

export * from './StockTabContent.types';
