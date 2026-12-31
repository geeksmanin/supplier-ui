import React from 'react';
import { SelectOption, useMediaQuery } from '@geeksman/core-ui';
import { StockDimensionType } from './StockLedgerView.types';
import { useQuickStockVoucherModal } from '../hooks/useQuickStockVoucherModal';
import { QuickStockVoucherModalDesktop } from './QuickStockVoucherModal.desktop';
import { QuickStockVoucherModalMobile } from './QuickStockVoucherModal.mobile';

export interface QuickStockVoucherModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  dimensionType?: StockDimensionType;
  activeAccountCode?: string;
  locationsList: SelectOption[];
  suppliersList: SelectOption[];
  customersList: SelectOption[];
  variantsList: SelectOption[];
}

export const QuickStockVoucherModal: React.FC<QuickStockVoucherModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const viewProps = useQuickStockVoucherModal(props);

  return isDesktop ? (
    <QuickStockVoucherModalDesktop {...viewProps} />
  ) : (
    <QuickStockVoucherModalMobile {...viewProps} />
  );
};
