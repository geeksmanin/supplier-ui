import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { OrderCartAddressModalDesktop } from './OrderCartAddressModal.desktop';
import { OrderCartAddressModalMobile } from './OrderCartAddressModal.mobile';

export interface OrderCartAddressModalProps {
  showAddressModal: boolean;
  setShowAddressModal: (val: boolean) => void;
  newAddressType: 'BILLING' | 'SHIPPING';
  setNewAddressType: (val: 'BILLING' | 'SHIPPING') => void;
  newAddressLine1: string;
  setNewAddressLine1: (val: string) => void;
  newAddressLine2: string;
  setNewAddressLine2: (val: string) => void;
  newAddressCity: string;
  setNewAddressCity: (val: string) => void;
  newAddressState: string;
  setNewAddressState: (val: string) => void;
  newAddressPostalCode: string;
  setNewAddressPostalCode: (val: string) => void;
  newAddressCountry: string;
  setNewAddressCountry: (val: string) => void;
  newAddressIsDefault: boolean;
  setNewAddressIsDefault: (val: boolean) => void;
  isSubmittingAddress: boolean;
  onQuickAddAddress: (e: React.FormEvent) => void;
  styles: any;
}

export const OrderCartAddressModal: React.FC<OrderCartAddressModalProps> = (props) => {
  const isMobile = useIsMobile();
  return isMobile ? <OrderCartAddressModalMobile {...props} /> : <OrderCartAddressModalDesktop {...props} />;
};
