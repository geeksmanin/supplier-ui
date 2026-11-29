import React from 'react';
import { PurchaseDocCardMobile } from '../PurchaseDocCard.mobile';
import { PurchaseDocCardProps } from '../PurchaseDocCard.types';

export const PurchaseOrderDocCardMobile: React.FC<PurchaseDocCardProps> = (props) => {
  return <PurchaseDocCardMobile {...props} />;
};

export default PurchaseOrderDocCardMobile;

