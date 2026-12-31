import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useLeadConvertModal } from './useLeadConvertModal';
import { LeadConvertModalDesktop } from './LeadConvertModal.desktop';
import { LeadConvertModalMobile } from './LeadConvertModal.mobile';
import type { LeadConvertModalProps } from './LeadConvertModal.types';

export const LeadConvertModal: React.FC<LeadConvertModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const state = useLeadConvertModal(props);

  if (!props.isOpen || !props.lead) return null;

  const viewProps = {
    onClose: props.onClose,
    displayName: state.displayName,
    setDisplayName: state.setDisplayName,
    legalName: state.legalName,
    setLegalName: state.setLegalName,
    email: state.email,
    setEmail: state.setEmail,
    phone: state.phone,
    setPhone: state.setPhone,
    orgName: state.orgName,
    setOrgName: state.setOrgName,
    createEnquiry: state.createEnquiry,
    setCreateEnquiry: state.setCreateEnquiry,
    enquiryItems: state.enquiryItems,
    submitting: state.submitting,
    error: state.error,
    onAddItem: state.handleAddItem,
    onRemoveItem: state.handleRemoveItem,
    onItemChange: state.handleItemChange,
    onSubmit: state.handleSubmit,
  };

  return isDesktop ? (
    <LeadConvertModalDesktop {...viewProps} />
  ) : (
    <LeadConvertModalMobile {...viewProps} />
  );
};
