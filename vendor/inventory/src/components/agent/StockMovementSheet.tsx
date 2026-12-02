import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { StockMovementSheetDesktop } from './StockMovementSheet.desktop';
import { StockMovementSheetMobile } from './StockMovementSheet.mobile';
import { StockMovementSheetProps } from './StockMovementSheet.types';

export const StockMovementSheet: React.FC<StockMovementSheetProps> = (props) => {
  const isMobile = useMediaQuery('(max-width: 768px)');
  return isMobile ? (
    <StockMovementSheetMobile {...props} />
  ) : (
    <StockMovementSheetDesktop {...props} />
  );
};

export { StockMovementSheetDesktop, StockMovementSheetMobile };
export * from './StockMovementSheet.types';
export { useStockMovementForm } from '../../hooks/useStockMovementForm';
