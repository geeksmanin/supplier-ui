import React from 'react';
import { ConfirmModal, useMediaQuery } from '@geeksman/core-ui';
import { useGRNCreate } from '../hooks/useGRNCreate';
import { GRNCreatePageDesktop } from './GRNCreatePage.desktop';
import { GRNCreatePageMobile } from './GRNCreatePage.mobile';
import { GrnFastFormPage } from './GrnFastFormPage';

export interface GRNCreateClassicPageProps {
  onSwitchToFast?: () => void;
}

export const GRNCreateClassicPage: React.FC<GRNCreateClassicPageProps> = ({ onSwitchToFast }) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { subProps, showExitConfirm, setShowExitConfirm, confirmDiscard } = useGRNCreate(onSwitchToFast);

  return (
    <>
      {isDesktop ? <GRNCreatePageDesktop {...subProps} /> : <GRNCreatePageMobile {...subProps} />}
      <ConfirmModal
        isOpen={showExitConfirm}
        title="Discard Unsaved GRN?"
        message="You have unsaved changes in this Goods Receipt form. Leaving now will discard unsubmitted entries unless auto-saved to drafts."
        confirmText="Discard & Exit"
        cancelText="Stay on Form"
        onConfirm={confirmDiscard}
        onCancel={() => setShowExitConfirm(false)}
      />
    </>
  );
};

export const GRNCreatePage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { viewMode, setViewMode } = useGRNCreate();

  if (isDesktop && viewMode === 'fast') {
    return <GrnFastFormPage onSwitchToClassic={() => setViewMode('classic')} />;
  }

  return <GRNCreateClassicPage onSwitchToFast={() => setViewMode('fast')} />;
};
