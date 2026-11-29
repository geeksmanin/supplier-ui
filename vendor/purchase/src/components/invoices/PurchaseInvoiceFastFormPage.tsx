import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { usePurchaseInvoiceFastForm } from '../../hooks/usePurchaseInvoiceFastForm';
import { PurchaseInvoiceFastFormPageDesktop } from './PurchaseInvoiceFastFormPage.desktop';
import { PurchaseInvoiceFastFormPageMobile } from './PurchaseInvoiceFastFormPage.mobile';

export const PurchaseInvoiceFastFormPage: React.FC = () => {
  const form = usePurchaseInvoiceFastForm();
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return <PurchaseInvoiceFastFormPageDesktop form={form} />;
  }

  return <PurchaseInvoiceFastFormPageMobile form={form} />;
};

export default PurchaseInvoiceFastFormPage;
