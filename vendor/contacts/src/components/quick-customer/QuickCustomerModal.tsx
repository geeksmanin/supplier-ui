import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useQuickCustomerForm } from '../../hooks/useQuickCustomer';
import { QuickCustomerModalProps } from './QuickCustomerModal.types';
import { QuickCustomerModalDesktop } from './QuickCustomerModal.desktop';
import { QuickCustomerModalMobile } from './QuickCustomerModal.mobile';

export const QuickCustomerModal: React.FC<QuickCustomerModalProps> = ({
  isOpen,
  initialPhone = '',
  fieldConfig,
  onClose,
  onCustomerCreated,
}) => {
  const isMobile = useIsMobile();
  const form = useQuickCustomerForm({
    initialPhone,
    requirePhone: Boolean(fieldConfig?.requirePhone),
    onCustomerCreated,
    onClose,
  });

  const viewProps = {
    isOpen,
    fieldConfig,
    onClose,
    ...form,
  };

  return isMobile ? (
    <QuickCustomerModalMobile {...viewProps} />
  ) : (
    <QuickCustomerModalDesktop {...viewProps} />
  );
};
