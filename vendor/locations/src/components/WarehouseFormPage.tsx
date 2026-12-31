import React from 'react';
import { ConfirmModal, useMediaQuery } from '@geeksman/core-ui';
import { useWarehouseForm } from '../hooks/useWarehouseForm';
import { WarehouseFormPageDesktop } from './WarehouseFormPage.desktop';
import { WarehouseFormPageMobile } from './WarehouseFormPage.mobile';

export const WarehouseFormPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { viewProps, showDiscardModal, setShowDiscardModal, handleConfirmDiscard } = useWarehouseForm();

  return (
    <>
      {isDesktop ? <WarehouseFormPageDesktop {...viewProps} /> : <WarehouseFormPageMobile {...viewProps} />}
      <ConfirmModal
        isOpen={showDiscardModal}
        title="Discard Unsaved Changes?"
        message="You have unsaved changes. Are you sure you want to leave without saving?"
        onConfirm={handleConfirmDiscard}
        onCancel={() => setShowDiscardModal(false)}
        confirmText="Discard"
        variant="danger"
      />
    </>
  );
};
