import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useQuickPurchaseDeskForm } from '../../hooks/useQuickPurchaseDeskForm';
import { QuickPurchaseCardDesktop } from './QuickPurchaseCard.desktop';
import { QuickPurchaseCardMobile } from './QuickPurchaseCard.mobile';

export interface QuickPurchaseCardProps {
  onClose: () => void;
  onSuccess: (newDoc: any) => void;
  initialMode?: 'PO' | 'INVOICE';
  defaultWarehouseId?: string;
  className?: string;
  fullWidth?: boolean;
  fullHeight?: boolean;
  maxWidth?: number | string;
}

export interface QuickPurchaseCardViewProps extends QuickPurchaseCardProps {
  form: ReturnType<typeof useQuickPurchaseDeskForm>;
}

export const QuickPurchaseCard: React.FC<QuickPurchaseCardProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const form = useQuickPurchaseDeskForm({
    ...props,
    onSuccess: (newDoc) => {
      props.onSuccess(newDoc);
    },
  });

  return isDesktop ? (
    <QuickPurchaseCardDesktop {...props} form={form} />
  ) : (
    <QuickPurchaseCardMobile {...props} form={form} />
  );
};

export default QuickPurchaseCard;
export * from './QuickPurchaseCard.desktop';
export * from './QuickPurchaseCard.mobile';
