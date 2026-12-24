import React from 'react';
import { LedgerSummaryRow } from './StockLedgerView.types';
import { StockLedgerSerialModalDesktop } from './StockLedgerSerialModal.desktop';
import { StockLedgerSerialModalMobile } from './StockLedgerSerialModal.mobile';

export interface StockLedgerSerialModalProps {
  row: LedgerSummaryRow | null;
  variant?: 'desktop' | 'mobile';
  onClose: () => void;
  onNavigateToPassport: (serialNo: string) => void;
}

export const StockLedgerSerialModal: React.FC<StockLedgerSerialModalProps> = ({
  row,
  variant = 'desktop',
  onClose,
  onNavigateToPassport,
}) => {
  if (!row) return null;
  const totalCount = (row.serials && row.serials.length) || row.serials_count || 0;

  return variant === 'mobile' ? (
    <StockLedgerSerialModalMobile
      row={row}
      totalCount={totalCount}
      onClose={onClose}
      onNavigateToPassport={onNavigateToPassport}
    />
  ) : (
    <StockLedgerSerialModalDesktop
      row={row}
      totalCount={totalCount}
      onClose={onClose}
      onNavigateToPassport={onNavigateToPassport}
    />
  );
};
