import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useStockMovementForm } from '../../hooks/useStockMovementForm';
import { StockMovementSheetDesktop } from './StockMovementSheet.desktop';
import { StockMovementSheetMobile } from './StockMovementSheet.mobile';
import { StockMovementSheetProps } from './StockMovementSheet.types';

export const StockMovementSheet: React.FC<StockMovementSheetProps> = (props) => {
  const isMobile = useMediaQuery('(max-width: 768px)');
  const formState = useStockMovementForm({ ...props, isMobile });
  return isMobile ? (
    <StockMovementSheetMobile {...props} {...formState} />
  ) : (
    <StockMovementSheetDesktop {...props} {...formState} />
  );
};

export { StockMovementSheetDesktop, StockMovementSheetMobile };
export * from './StockMovementSheet.types';
export { useStockMovementForm } from '../../hooks/useStockMovementForm';
