import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useQuickProductCreate } from '../hooks/useQuickProductCreate';
import { QuickProductModalProps } from './QuickProductModal.types';
import { QuickProductModalDesktop } from './QuickProductModal.desktop';
import { QuickProductModalMobile } from './QuickProductModal.mobile';

export const QuickProductModal: React.FC<QuickProductModalProps> = ({
  isOpen,
  initialValues,
  fieldConfig,
  fullFormUrl,
  onClose,
  onSuccess,
}) => {
  const isMobile = useIsMobile();
  const form = useQuickProductCreate({
    isOpen,
    initialValues,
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
    onFormKeyDown: form.handleFormKeyDown,
    ...form,
  };

  return isMobile ? (
    <QuickProductModalMobile {...viewProps} />
  ) : (
    <QuickProductModalDesktop {...viewProps} />
  );
};
