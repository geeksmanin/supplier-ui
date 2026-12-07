import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { usePurchaseOrderForm } from '../../hooks/usePurchaseOrderForm';
import { PurchaseOrderFastFormPage } from './PurchaseOrderFastFormPage';
import { PurchaseOrderFormPageDesktop } from './PurchaseOrderFormPage.desktop';
import { PurchaseOrderFormPageMobile } from './PurchaseOrderFormPage.mobile';

export const PurchaseOrderFormPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const form = usePurchaseOrderForm();

  if (form.isNew && form.viewMode === 'fast') {
    return <PurchaseOrderFastFormPage onSwitchToClassic={() => form.setViewMode('classic')} />;
  }

  return isDesktop ? (
    <PurchaseOrderFormPageDesktop form={form} onSwitchToFast={() => form.setViewMode('fast')} />
  ) : (
    <PurchaseOrderFormPageMobile form={form} onSwitchToFast={() => form.setViewMode('fast')} />
  );
};
