import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useSubscriptionProductSelector } from '../hooks/useSubscriptionProductSelector';
import { SubscriptionProductSelectorModalDesktop } from './SubscriptionProductSelectorModal.desktop';
import { SubscriptionProductSelectorModalMobile } from './SubscriptionProductSelectorModal.mobile';

import type { SubscriptionSelectorResult, SubscriptionProductSelectorModalProps } from './SubscriptionProductSelectorModal.types';
export type { SubscriptionSelectorResult, SubscriptionProductSelectorModalProps };

export const SubscriptionProductSelectorModal: React.FC<SubscriptionProductSelectorModalProps> = (props) => {
  const isMobile = useIsMobile();
  const state = useSubscriptionProductSelector(props);

  const viewProps = {
    isOpen: props.isOpen,
    onClose: props.onClose,
    loading: state.loading,
    products: state.products,
    selectedProduct: state.selectedProduct,
    availableVariants: state.availableVariants,
    selectedProductId: state.selectedProductId,
    selectedVariantId: state.selectedVariantId,
    licenseNumber: state.licenseNumber,
    setLicenseNumber: state.setLicenseNumber,
    durationMonths: state.durationMonths,
    setDurationMonths: state.setDurationMonths,
    unitPrice: state.unitPrice,
    setUnitPrice: state.setUnitPrice,
    quantity: state.quantity,
    setQuantity: state.setQuantity,
    onGenerateLicense: state.handleGenerateLicense,
    onProductChange: state.handleProductChange,
    onVariantChange: state.handleVariantChange,
    onConfirmSelection: state.handleConfirmSelection,
  };

  return isMobile ? (
    <SubscriptionProductSelectorModalMobile {...viewProps} />
  ) : (
    <SubscriptionProductSelectorModalDesktop {...viewProps} />
  );
};
