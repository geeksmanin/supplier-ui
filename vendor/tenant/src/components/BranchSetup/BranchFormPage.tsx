import React from 'react';
import { ConfirmModal } from '@geeksman/core-ui';
import { BranchFormPageDesktop } from './BranchFormPage.desktop';
import { BranchFormPageMobile } from './BranchFormPage.mobile';
import { useBranchForm } from './useBranchForm';

export const BranchFormPage: React.FC = () => {
  const {
    isDesktop,
    viewProps,
    showCancelConfirm,
    setShowCancelConfirm,
    confirmDiscardAndLeave,
  } = useBranchForm();

  return (
    <>
      {isDesktop ? <BranchFormPageDesktop {...viewProps} /> : <BranchFormPageMobile {...viewProps} />}
      <ConfirmModal
        isOpen={showCancelConfirm}
        title="Discard Unsaved Changes?"
        message="You have unsaved changes on this branch form. Navigating away will lose your modifications."
        confirmText="Discard & Leave"
        variant="danger"
        onConfirm={confirmDiscardAndLeave}
        onCancel={() => setShowCancelConfirm(false)}
      />
    </>
  );
};
