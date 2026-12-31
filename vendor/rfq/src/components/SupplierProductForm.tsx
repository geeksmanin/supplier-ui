import React from 'react';
import { ConfirmModal } from '@geeksman/core-ui';
import { useSupplierProductForm } from '../hooks/useSupplierProductForm';
import { SupplierProductFormDesktop } from './SupplierProductForm.desktop';
import { SupplierProductFormMobile } from './SupplierProductForm.mobile';

export type { VariantForm, SupplierProductFormProps } from './SupplierProductForm.types';

export function SupplierProductForm() {
  const {
    isDesktop,
    formProps,
    showClearConfirm,
    setShowClearConfirm,
    confirmClearForm,
    showCancelConfirm,
    setShowCancelConfirm,
    confirmCancel,
  } = useSupplierProductForm();

  return (
    <>
      {isDesktop ? (
        <SupplierProductFormDesktop {...formProps} />
      ) : (
        <SupplierProductFormMobile {...formProps} />
      )}
      <ConfirmModal
        isOpen={showClearConfirm}
        title="Clear Form"
        message="This will reset all fields and delete the saved draft. Are you sure?"
        confirmText="Yes, Clear Form"
        cancelText="Keep Editing"
        variant="danger"
        onConfirm={confirmClearForm}
        onCancel={() => setShowClearConfirm(false)}
      />
      <ConfirmModal
        isOpen={showCancelConfirm}
        title="Discard Changes"
        message="Discard all unsaved changes?"
        confirmText="Discard"
        cancelText="Keep Editing"
        variant="danger"
        onConfirm={confirmCancel}
        onCancel={() => setShowCancelConfirm(false)}
      />
    </>
  );
}
