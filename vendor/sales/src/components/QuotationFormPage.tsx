import React from 'react';
import { ConfirmModal, useMediaQuery } from '@geeksman/core-ui';
import { QuotationFormPageDesktop } from './QuotationFormPage.desktop';
import { QuotationFormPageMobile } from './QuotationFormPage.mobile';
import { ConvertQuotationModal } from './ConvertQuotationModal';
import { useQuotationFormPage } from '../hooks/useQuotationFormPage';

import type { QuotationLineItem } from './QuotationFormPage.types';
export type { QuotationLineItem };

export const QuotationFormPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const {
    id,
    sharedProps,
    showConvertModal,
    setShowConvertModal,
    showDiscardConfirm,
    setShowDiscardConfirm,
    confirmDiscard,
    onConvertedNavigate,
  } = useQuotationFormPage();

  return (
    <>
      {isDesktop ? (
        <QuotationFormPageDesktop {...sharedProps} />
      ) : (
        <QuotationFormPageMobile {...sharedProps} />
      )}

      {id && (
        <ConvertQuotationModal
          isOpen={showConvertModal}
          onClose={() => setShowConvertModal(false)}
          quotation={{
            id: Number(id),
            quotation_number: sharedProps.quotationNumber,
            version: sharedProps.version,
            customer_id: sharedProps.customerId,
            status: sharedProps.status,
            is_active: true,
            subtotal: sharedProps.calculatedSubtotal,
            discount_amount: sharedProps.discountAmount,
            tax_amount: sharedProps.taxAmount,
            total_amount: sharedProps.calculatedGrandTotal,
            quotation_date: sharedProps.quotationDate,
          }}
          onConverted={(order) => onConvertedNavigate(order.id)}
        />
      )}

      <ConfirmModal
        isOpen={showDiscardConfirm}
        onCancel={() => setShowDiscardConfirm(false)}
        onConfirm={confirmDiscard}
        title="Discard Unsaved Changes?"
        message="You have unsaved changes. Are you sure you want to leave without saving?"
        confirmText="Discard"
        variant="danger"
      />
    </>
  );
};
