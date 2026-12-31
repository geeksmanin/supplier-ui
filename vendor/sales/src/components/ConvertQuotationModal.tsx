import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { ConvertQuotationModalProps } from './ConvertQuotationModal.types';
import { ConvertQuotationModalDesktop } from './ConvertQuotationModal.desktop';
import { ConvertQuotationModalMobile } from './ConvertQuotationModal.mobile';
import { useConvertQuotationModal } from '../hooks/useConvertQuotationModal';

export const ConvertQuotationModal: React.FC<ConvertQuotationModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const state = useConvertQuotationModal(props);

  if (!props.isOpen || !props.quotation) return null;

  const subProps = {
    isOpen: props.isOpen,
    onClose: props.onClose,
    quotation: props.quotation,
    loading: state.loading,
    submitting: state.submitting,
    lines: state.lines,
    expectedDeliveryDate: state.expectedDeliveryDate,
    setExpectedDeliveryDate: state.setExpectedDeliveryDate,
    notes: state.notes,
    setNotes: state.setNotes,
    onToggleLine: state.handleToggleLine,
    onChangeConvertQty: state.handleChangeConvertQty,
    onQuickFillMax: state.handleQuickFillMax,
    onConvert: state.handleConvert,
    totalSelectedItems: state.totalSelectedItems,
    totalConvertAmount: state.totalConvertAmount,
  };

  return isDesktop ? (
    <ConvertQuotationModalDesktop {...subProps} />
  ) : (
    <ConvertQuotationModalMobile {...subProps} />
  );
};
