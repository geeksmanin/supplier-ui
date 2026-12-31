import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { OrderCartDesktop } from './OrderCart.desktop';
import { OrderCartMobile } from './OrderCart.mobile';
import { useOrderCartPage } from './useOrderCartPage';

export interface OrderCartProps {
  draftCart: any[];
  resolvedDraftLines: any[];
  loadingDraft: boolean;
  updateDraftQty: (productId: string, qty: number) => void;
  removeDraftItem: (productId: string) => void;
  submitDraftOrder: (remarks?: string, billingAddress?: string, shippingAddress?: string) => Promise<void>;
  addresses: any[];
  billingAddress: string;
  setBillingAddress: (addr: string) => void;
  shippingAddress: string;
  setShippingAddress: (addr: string) => void;
  createAddress: (addr: any) => Promise<boolean>;
  refreshCart: () => void;
  remarks: string;
  setRemarks: (val: string) => void;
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
  onEmptyCart: () => void;
  onGoToCatalog: () => void;
}

export const OrderCart: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const props = useOrderCartPage();

  return isDesktop ? <OrderCartDesktop {...props} /> : <OrderCartMobile {...props} />;
};
