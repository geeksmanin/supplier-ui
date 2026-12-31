import { useEffect, useState, useCallback } from 'react';
import { usePartyLedger } from '../../hooks/usePartyLedger';
import type { VoucherReferenceEntriesResponse } from './partyLedger.types';
import type { VoucherEntriesDrawerProps } from './VoucherEntriesDrawer.types';

export function useVoucherEntriesDrawer({
  isOpen,
  voucherId,
  reference,
  onVoided,
}: VoucherEntriesDrawerProps) {
  const { loading, submitting, getEntriesByVoucherID, getEntriesByVoucherReference, voidVoucher } = usePartyLedger();
  const [data, setData] = useState<VoucherReferenceEntriesResponse | null>(null);
  const [voidTargetId, setVoidTargetId] = useState<number | null>(null);
  const [voidReason, setVoidReason] = useState<string>('');

  const loadEntries = useCallback(async () => {
    if (!isOpen) return;
    if (voucherId) {
      setData(await getEntriesByVoucherID(voucherId));
    } else if (reference?.trim()) {
      setData(await getEntriesByVoucherReference(reference.trim()));
    } else {
      setData(null);
    }
  }, [isOpen, voucherId, reference, getEntriesByVoucherID, getEntriesByVoucherReference]);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const handleConfirmVoid = useCallback(async () => {
    if (!voidTargetId) return;
    const ok = await voidVoucher(voidTargetId, voidReason.trim() || 'Voided via Party Ledger UI');
    setVoidTargetId(null);
    setVoidReason('');
    if (ok) {
      await loadEntries();
      onVoided?.();
    }
  }, [voidTargetId, voidReason, voidVoucher, loadEntries, onVoided]);

  const titleText = voucherId
    ? `Voucher #${voucherId} Double-Entry Drilldown`
    : `Voucher Reference: ${reference || ''}`;

  return {
    titleText,
    loading,
    submitting,
    data,
    voidTargetId,
    setVoidTargetId,
    voidReason,
    setVoidReason,
    handleConfirmVoid,
  };
}
