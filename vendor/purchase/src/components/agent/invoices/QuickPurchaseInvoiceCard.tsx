import React from 'react';
import { QuickPurchaseCard, QuickPurchaseCardProps } from '../QuickPurchaseCard';

export type QuickPurchaseInvoiceCardProps = Omit<QuickPurchaseCardProps, 'initialMode'>;

export const QuickPurchaseInvoiceCard: React.FC<QuickPurchaseInvoiceCardProps> = (props) => {
  return <QuickPurchaseCard {...props} initialMode="INVOICE" />;
};

export default QuickPurchaseInvoiceCard;

