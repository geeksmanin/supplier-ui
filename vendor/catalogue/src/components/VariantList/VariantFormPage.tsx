import React from 'react';
import { ConfirmModal, useMediaQuery } from '@geeksman/core-ui';
import { VariantFormPageDesktop } from './VariantFormPage.desktop';
import { VariantFormPageMobile } from './VariantFormPage.mobile';
import { useVariantFormPage } from '../../hooks/useVariantForm';

export * from './VariantFormPage.types';

export const VariantFormPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { viewProps, showDiscardConfirm, setShowDiscardConfirm, proceedCancel } = useVariantFormPage();

  return (
    <>
      {isDesktop ? <VariantFormPageDesktop {...viewProps} /> : <VariantFormPageMobile {...viewProps} />}
      <ConfirmModal
        isOpen={showDiscardConfirm}
        title="Discard Unsaved Changes"
        message="Discard all unsaved changes?"
        confirmText="Discard"
        variant="danger"
        onConfirm={() => {
          setShowDiscardConfirm(false);
          proceedCancel();
        }}
        onCancel={() => setShowDiscardConfirm(false)}
      />
    </>
  );
};
