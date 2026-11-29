import React from 'react';
import { PurchaseDocCardMobile } from '../PurchaseDocCard.mobile';
import { PurchaseDocCardProps } from '../PurchaseDocCard.types';

export const PurchaseInvoiceDocCardMobile: React.FC<PurchaseDocCardProps> = (props) => {
  return <PurchaseDocCardMobile {...props} />;
};

export default PurchaseInvoiceDocCardMobile;

