import React from 'react';
import { QuickPurchaseCard, QuickPurchaseCardProps } from '../QuickPurchaseCard';

export type QuickPurchaseOrderCardProps = Omit<QuickPurchaseCardProps, 'initialMode'>;

export const QuickPurchaseOrderCard: React.FC<QuickPurchaseOrderCardProps> = (props) => {
  return <QuickPurchaseCard {...props} initialMode="PO" />;
};

export default QuickPurchaseOrderCard;

