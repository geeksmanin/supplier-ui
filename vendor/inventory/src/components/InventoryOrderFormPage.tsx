import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useInventoryOrderForm } from '../hooks/useInventoryOrderForm';
import { InventoryOrderFormPageDesktop } from './InventoryOrderFormPage.desktop';
import { InventoryOrderFormPageMobile } from './InventoryOrderFormPage.mobile';
import { InventoryOrderFormModals } from './InventoryOrderFormModals';

export const InventoryOrderFormPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const form = useInventoryOrderForm();

  return (
    <>
      {isDesktop ? (
        <InventoryOrderFormPageDesktop {...form.sharedFormProps} />
      ) : (
        <InventoryOrderFormPageMobile {...form.sharedFormProps} />
      )}
      <InventoryOrderFormModals
        showScannerModal={form.showScannerModal}
        setShowScannerModal={form.setShowScannerModal}
        showItemScannerModal={form.showItemScannerModal}
        setShowItemScannerModal={form.setShowItemScannerModal}
        showConfirmModal={form.showConfirmModal}
        setShowConfirmModal={form.setShowConfirmModal}
        setOrderReference={form.setOrderReference}
        resolveAndSelectVariant={form.resolveAndSelectVariant}
        markDirty={form.markDirty}
        setIsDirty={form.setIsDirty}
        navigateBack={form.navigateBack}
        showToast={form.showToast}
      />
    </>
  );
};
