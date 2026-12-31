import React from 'react';
import { ConfirmModal, useMediaQuery } from '@geeksman/core-ui';
import { useGrnFastForm } from '../hooks/useGrnFastForm';
import { GrnFastFormPageDesktop } from './GrnFastFormPage.desktop';
import { GrnFastFormPageMobile } from './GrnFastFormPage.mobile';

export interface GrnFastFormPageProps {
  onSwitchToClassic?: () => void;
}

export const GrnFastFormPage: React.FC<GrnFastFormPageProps> = ({ onSwitchToClassic }) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const fastForm = useGrnFastForm();

  return (
    <>
      {isDesktop ? (
        <GrnFastFormPageDesktop onSwitchToClassic={onSwitchToClassic} {...fastForm} />
      ) : (
        <GrnFastFormPageMobile onSwitchToClassic={onSwitchToClassic} {...fastForm} />
      )}
      <ConfirmModal
        isOpen={fastForm.showExitConfirm}
        title="Discard Unsaved GRN?"
        message="You have unsaved changes in this Goods Receipt form. Leaving now will discard unsubmitted entries unless auto-saved to drafts."
        confirmText="Discard & Exit"
        cancelText="Stay on Form"
        onConfirm={fastForm.confirmDiscard}
        onCancel={() => fastForm.setShowExitConfirm(false)}
      />
    </>
  );
};
