import React, { useEffect, useState } from 'react';
import { Button, ConfirmModal, Input, MobileBottomBanner, useMediaQuery } from '@geeksman/core-ui';
import { X, Ban, Layers } from 'lucide-react';
import { usePartyLedger } from '../../hooks/usePartyLedger';
import { formatINR, formatLedgerDate, type VoucherReferenceEntriesResponse } from './partyLedger.types';
import { partyLedgerStyles as s } from './partyLedger.styles';
import { LedgerSkeletonCards } from './LedgerSkeletonCards';

export interface VoucherEntriesDrawerProps {
  isOpen: boolean;
  voucherId?: number | null;
  reference?: string | null;
  onClose: () => void;
  onVoided?: () => void;
}

export const VoucherEntriesDrawer: React.FC<VoucherEntriesDrawerProps> = ({
  isOpen,
  voucherId,
  reference,
  onClose,
  onVoided,
}) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { loading, submitting, getEntriesByVoucherID, getEntriesByVoucherReference, voidVoucher } = usePartyLedger();
  const [data, setData] = useState<VoucherReferenceEntriesResponse | null>(null);
  const [voidTargetId, setVoidTargetId] = useState<number | null>(null);
  const [voidReason, setVoidReason] = useState<string>('');

  const loadEntries = async () => {
    if (!isOpen) return;
    if (voucherId) {
      setData(await getEntriesByVoucherID(voucherId));
    } else if (reference?.trim()) {
      setData(await getEntriesByVoucherReference(reference.trim()));
    } else {
      setData(null);
    }
  };

  useEffect(() => {
    loadEntries();
  }, [isOpen, voucherId, reference]);

  if (!isOpen) return null;

  const handleConfirmVoid = async () => {
    if (!voidTargetId) return;
    const ok = await voidVoucher(voidTargetId, voidReason.trim() || 'Voided via Party Ledger UI');
    setVoidTargetId(null);
    setVoidReason('');
    if (ok) {
      await loadEntries();
      onVoided?.();
    }
  };

  const titleText = voucherId
    ? `Voucher #${voucherId} Double-Entry Drilldown`
    : `Voucher Reference: ${reference || ''}`;

  const body = (
    <div style={s.drawerBody}>
      {loading && <LedgerSkeletonCards rows={4} />}
      {!loading && !data && <div style={s.emptyBox}>No voucher entries found for the requested reference or voucher ID.</div>}

      {!loading && data && (
        <>
          {(data.vouchers || []).map((v) => (
            <div key={v.voucher_id} style={s.sectionCard}>
              <div style={s.toolbar}>
                <div>
                  <div style={s.sectionTitle}>{v.voucher_number} · {v.voucher_type}</div>
                  <div style={s.kpiLabel}>{formatLedgerDate(v.transaction_date)} · Ref: {v.reference || '—'}</div>
                </div>
                <div style={s.toolbarActions}>
                  <span style={s.scopePill}>{v.status}</span>
                  {v.status === 'POSTED' && (
                    <Button
                      variant="danger"
                      disabled={submitting}
                      onClick={() => { setVoidReason(''); setVoidTargetId(v.voucher_id); }}
                    >
                      <Ban size={14} /> Void Voucher
                    </Button>
                  )}
                </div>
              </div>
              <div style={s.kpiGrid}>
                <div style={s.kpiCard}>
                  <div style={s.kpiLabel}>Total Debit</div>
                  <div style={s.kpiValue}>{formatINR(v.total_debit)}</div>
                </div>
                <div style={s.kpiCard}>
                  <div style={s.kpiLabel}>Total Credit</div>
                  <div style={s.kpiValue}>{formatINR(v.total_credit)}</div>
                </div>
              </div>
              {v.narration && <div style={s.fieldLabel}>Narration: {v.narration}</div>}
            </div>
          ))}

          <div style={s.tableCard}>
            <div style={s.tableWrap}>
              <table style={s.table}>
                <thead>
                  <tr>
                    <th style={s.th}>Target</th>
                    <th style={s.th}>Account</th>
                    <th style={s.th}>Direction</th>
                    <th style={s.th}>Branch</th>
                    <th style={s.thRight}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {(data.entries || []).map((e) => (
                    <tr key={e.id}>
                      <td style={s.td}><span style={s.scopePill}>{e.ledger_target}</span></td>
                      <td style={s.td}>{e.account_code}</td>
                      <td style={s.td}>{e.entry_type}</td>
                      <td style={s.td}>{e.branch_code ? <span style={s.branchBadge}>{e.branch_code}</span> : '—'}</td>
                      <td style={s.tdRight}>{formatINR(e.amount)}</td>
                    </tr>
                  ))}
                  {(!data.entries || data.entries.length === 0) && (
                    <tr><td colSpan={5} style={s.emptyBox}>No ledger entry legs returned.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {voidTargetId !== null && (
            <div style={s.fieldGroup}>
              <label style={s.fieldLabel} htmlFor="void-voucher-reason">Void Reason (recorded on reversal voucher)</label>
              <Input
                id="void-voucher-reason"
                value={voidReason}
                onChange={(ev: any) => setVoidReason(ev.target.value)}
                placeholder="e.g., Duplicate invoice entry"
              />
            </div>
          )}
        </>
      )}

      <ConfirmModal
        isOpen={voidTargetId !== null}
        title="Void & Reverse Voucher?"
        message="This atomically marks the voucher VOIDED and posts an equal-and-opposite reversal voucher so company-wide balances stay reconciled."
        confirmText="Confirm Void"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleConfirmVoid}
        onCancel={() => setVoidTargetId(null)}
      />
    </div>
  );

  if (!isDesktop) {
    return <MobileBottomBanner isOpen={isOpen} onClose={onClose} title={titleText}>{body}</MobileBottomBanner>;
  }

  return (
    <div style={s.drawerBackdrop} onClick={onClose} role="dialog" aria-modal="true" aria-label={titleText}>
      <div style={s.drawerPanel} onClick={(e) => e.stopPropagation()}>
        <div style={s.drawerHeader}>
          <div style={s.toolbarActions}>
            <Layers size={18} />
            <span style={s.sectionTitle}>{titleText}</span>
          </div>
          <Button variant="secondary" onClick={onClose} aria-label="Close drawer"><X size={16} /></Button>
        </div>
        {body}
      </div>
    </div>
  );
};
