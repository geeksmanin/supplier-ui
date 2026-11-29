import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { QuickPurchaseDeskModalDesktop } from './QuickPurchaseDeskModal.desktop';
import { QuickPurchaseDeskModalMobile } from './QuickPurchaseDeskModal.mobile';

export interface QuickPurchaseDeskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newDoc: any) => void;
  initialMode?: 'PO' | 'INVOICE';
  defaultWarehouseId?: string;
}

export const QuickPurchaseDeskModal: React.FC<QuickPurchaseDeskModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (!props.isOpen) return null;

  return isDesktop ? (
    <QuickPurchaseDeskModalDesktop {...props} />
  ) : (
    <QuickPurchaseDeskModalMobile {...props} />
  );
};

export default QuickPurchaseDeskModal;
export * from './QuickPurchaseDeskModal.desktop';
export * from './QuickPurchaseDeskModal.mobile';
