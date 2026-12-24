import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useQuickContactForm } from '../../hooks/useQuickContactForm';
import { QuickContactModalProps } from './QuickContactModal.types';
import { QuickContactModalDesktop } from './QuickContactModal.desktop';
import { QuickContactModalMobile } from './QuickContactModal.mobile';

export const QuickContactModal: React.FC<QuickContactModalProps> = ({
  isOpen,
  initialValues,
  lockedContext,
  fieldConfig,
  fullFormUrl,
  onClose,
  onSuccess,
}) => {
  const isMobile = useIsMobile();
  const form = useQuickContactForm({
    isOpen,
    initialValues,
    lockedContext,
    fieldConfig,
    fullFormUrl,
    onSuccess,
    onClose,
  });

  const viewProps = {
    isOpen,
    onClose,
    onOpenFullForm: form.handleOpenFullForm,
    onSubmit: form.handleSubmit,
    ...form,
  };

  return isMobile ? (
    <QuickContactModalMobile {...viewProps} />
  ) : (
    <QuickContactModalDesktop {...viewProps} />
  );
};
