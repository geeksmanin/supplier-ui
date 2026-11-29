import React, { useState } from 'react';
import { FastPayment, FastPaymentValue, useBranch } from '@geeksman/core-ui';
import { useOrganisationBankAccounts } from '@geeksman/contacts';
import { usePurchaseInvoices, RecordPurchasePaymentPayload } from '../../../hooks/usePurchaseInvoices';

export interface RecordPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoiceId: string | number;
  initialAmount: number;
  supplierId?: string;
  supplierName?: string;
  onSuccess: () => void;
}

export const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({
  isOpen,
  onClose,
  invoiceId,
  initialAmount,
  supplierId,
  supplierName,
  onSuccess,
}) => {
  const { recordPayment } = usePurchaseInvoices();
  const { activeBranchDetails } = useBranch();
  const { bankAccounts: branchBankAccounts, loading: branchBanksLoading } = useOrganisationBankAccounts(
    activeBranchDetails?.organisation_id
  );
  const { bankAccounts: supplierBankAccounts, loading: supplierBanksLoading } = useOrganisationBankAccounts(supplierId);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isOpen) return null;

  const handlePaymentSubmit = async (val: FastPaymentValue) => {
    if (val.paid_amount <= 0) return;
    setIsSubmitting(true);
    try {
      const payload: RecordPurchasePaymentPayload = {
        payment_mode: val.payment_mode,
        paid_amount: val.paid_amount,
        branch_bank_account_id: val.branch_bank_account_id,
        party_bank_account_id: val.party_bank_account_id,
        reference: val.reference,
        notes: val.notes,
        split_lines: val.split_lines?.map((sl) => ({
          payment_mode: sl.mode,
          amount: sl.amount,
          branch_bank_account_id: sl.branch_bank_account_id,
          party_bank_account_id: sl.party_bank_account_id,
          reference: sl.reference,
        })),
      };
      await recordPayment(invoiceId, payload);
      onClose();
      onSuccess();
    } catch {
      // Handled inside usePurchaseInvoices
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="max-w-xl w-full">
        <FastPayment
          key={String(invoiceId)}
          variant="modal"
          direction="OUTFLOW"
          title="Record Purchase Payment"
          partyType="SUPPLIER"
          partyName={supplierName || 'Supplier'}
          allowedModes={['CASH', 'BANK', 'UPI', 'CARD', 'CHEQUE', 'SPLIT']}
          allowCredit={false}
          totalDue={initialAmount}
          branchBankAccounts={branchBankAccounts}
          partyBankAccounts={supplierBankAccounts}
          branchBanksLoading={branchBanksLoading}
          partyBanksLoading={supplierBanksLoading}
          loading={isSubmitting}
          submitLabel="Record Payment"
          onSubmit={handlePaymentSubmit}
          onCancel={onClose}
        />
      </div>
    </div>
  );
};
