import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useQuickOrganisationForm } from '../../hooks/useQuickOrganisationForm';
import { QuickOrganisationModalProps } from './QuickOrganisationModal.types';
import { QuickOrganisationModalDesktop } from './QuickOrganisationModal.desktop';
import { QuickOrganisationModalMobile } from './QuickOrganisationModal.mobile';

export const QuickOrganisationModal: React.FC<QuickOrganisationModalProps> = ({
  isOpen,
  initialValues,
  lockedContext,
  fieldConfig,
  preset = 'invoice-b2b',
  fullFormUrl,
  onClose,
  onSuccess,
}) => {
  const isMobile = useIsMobile();
  const form = useQuickOrganisationForm({
    isOpen,
    initialValues,
    lockedContext,
    fieldConfig,
    preset,
    fullFormUrl,
    onSuccess,
    onClose,
  });

  const viewProps = {
    isOpen,
    onClose,
    fullFormUrl: form.fullFormUrl,
    onOpenFullForm: form.handleOpenFullForm,
    onSubmit: form.handleSubmit,
    onFormKeyDown: form.handleFormKeyDown,
    ...form,
  };

  return isMobile ? (
    <QuickOrganisationModalMobile {...viewProps} />
  ) : (
    <QuickOrganisationModalDesktop {...viewProps} />
  );
};
