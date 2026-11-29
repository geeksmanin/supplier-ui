import React, { useState } from 'react';
import { FastPayment, FastPaymentValue, useBranch, useToast } from '@geeksman/core-ui';
import { useOrganisationBankAccounts } from '@geeksman/contacts';
import { useSalesInvoicesApi } from '../../hooks/useSalesInvoices';

export interface RecordSalesPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoiceId: string | number;
  balanceDue: number;
  customerId?: string;
  customerName?: string;
  onPaymentSuccess?: () => void;
}

export const RecordSalesPaymentModal: React.FC<RecordSalesPaymentModalProps> = ({
  isOpen,
  onClose,
  invoiceId,
  balanceDue,
  customerId,
  customerName,
  onPaymentSuccess,
}) => {
  const { recordSalesInvoicePayment } = useSalesInvoicesApi();
  const { activeBranchDetails } = useBranch();
  const { showToast } = useToast();

  const { bankAccounts: branchBankAccounts, loading: branchBanksLoading } = useOrganisationBankAccounts(
    activeBranchDetails?.organisation_id
  );
  const { bankAccounts: customerBankAccounts, loading: customerBanksLoading } = useOrganisationBankAccounts(
    customerId
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (val: FastPaymentValue) => {
    setError(null);
    setSubmitting(true);
    try {
      await recordSalesInvoicePayment(invoiceId, {
        amount: val.paid_amount,
        payment_mode: val.payment_mode,
        payment_date: new Date().toISOString().split('T')[0],
        branch_bank_account_id: val.branch_bank_account_id,
        party_bank_account_id: val.party_bank_account_id,
        reference: val.reference,
        notes: val.notes,
        split_lines: val.split_lines,
      });
      showToast('Payment receipt recorded successfully.', 'success');
      if (onPaymentSuccess) onPaymentSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to record sales receipt');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FastPayment
      key={String(invoiceId)}
      variant="modal"
      direction="INFLOW"
      title="Record Customer Receipt"
      partyType="CUSTOMER"
      partyName={customerName || 'Customer'}
      allowedModes={['CASH', 'BANK', 'UPI', 'CARD', 'CHEQUE', 'SPLIT']}
      allowCredit={false}
      allowPartial={true}
      totalDue={balanceDue}
      branchBankAccounts={branchBankAccounts}
      partyBankAccounts={customerBankAccounts}
      branchBanksLoading={branchBanksLoading}
      partyBanksLoading={customerBanksLoading}
      onSubmit={handleSubmit}
      onCancel={onClose}
      loading={submitting}
      error={error}
      submitLabel={submitting ? 'Recording...' : 'Record Receipt'}
    />
  );
};
