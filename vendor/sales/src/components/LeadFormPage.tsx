import React from 'react';
import { ConfirmModal } from '@geeksman/core-ui';
import { useLeadForm } from '../hooks/useLeadForm';
import { LeadFormPageDesktop } from './LeadFormPage.desktop';
import { LeadFormPageMobile } from './LeadFormPage.mobile';

export const LeadFormPage: React.FC = () => {
  const {
    isDesktop,
    subProps,
    showExitConfirm,
    setShowExitConfirm,
    confirmExit,
  } = useLeadForm();

  return (
    <>
      {isDesktop ? (
        <LeadFormPageDesktop {...subProps} />
      ) : (
        <LeadFormPageMobile {...subProps} />
      )}

      <ConfirmModal
        isOpen={showExitConfirm}
        title="Unsaved Changes"
        message="You have unsaved changes in this lead form. Are you sure you want to exit? Your unsubmitted changes may be lost."
        confirmText="Leave Page"
        cancelText="Stay on Page"
        variant="danger"
        onConfirm={confirmExit}
        onCancel={() => setShowExitConfirm(false)}
      />
    </>
  );
};

export default LeadFormPage;
