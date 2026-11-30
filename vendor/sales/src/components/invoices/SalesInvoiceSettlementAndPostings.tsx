import React, { useState, useEffect, useCallback } from 'react';
import { CreditCard, Receipt, RefreshCw, Layers, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import {
  useSalesInvoicesApi,
  SalesInvoiceSettlementSummary,
  UnifiedVoucherPosting,
} from '../../hooks/useSalesInvoices';
import { RecordSalesPaymentModal } from './RecordSalesPaymentModal';

export interface SalesInvoiceSettlementAndPostingsProps {
  invoiceId: string | number;
  status: string;
  totalAmount: number;
  customerId?: string;
  customerName?: string;
  onPaymentRecorded?: () => void;
}

export const SalesInvoiceSettlementAndPostings: React.FC<SalesInvoiceSettlementAndPostingsProps> = ({
  invoiceId,
  status,
  totalAmount,
  customerId,
  customerName,
  onPaymentRecorded,
}) => {
  const { getSalesInvoiceSettlement, getSalesInvoicePostings } = useSalesInvoicesApi();

  const [settlement, setSettlement] = useState<SalesInvoiceSettlementSummary | null>(null);
  const [postings, setPostings] = useState<UnifiedVoucherPosting[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);

  const loadData = useCallback(async () => {
    if (!invoiceId) return;
    setLoading(true);
    try {
      const [settleRes, postRes] = await Promise.all([
        getSalesInvoiceSettlement(invoiceId),
        getSalesInvoicePostings(invoiceId),
      ]);
      setSettlement(settleRes);
      setPostings(postRes || []);
    } catch {
      // Non-blocking fetch
    } finally {
      setLoading(false);
    }
  }, [invoiceId, getSalesInvoiceSettlement, getSalesInvoicePostings]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const normalizedStatus = String(status || '').toUpperCase();
  const effectiveSettlementStatus =
    settlement?.settlement_status || (normalizedStatus === 'PAID' ? 'PAID' : 'UNPAID');
  const totalPaid = settlement ? Number(settlement.paid_amount || 0) : 0;
  const balanceDue = settlement ? Number(settlement.balance_amount ?? totalAmount) : totalAmount;

  const badge =
    effectiveSettlementStatus === 'PAID'
      ? { label: 'PAID', bg: '#dcfce7', color: '#15803d', border: '#86efac' }
      : effectiveSettlementStatus === 'PARTIALLY_PAID'
      ? { label: 'PARTIALLY PAID', bg: '#fef3c7', color: '#a16207', border: '#fde68a' }
      : { label: 'UNPAID', bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      {/* Settlement Card */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '10px',
          border: '1px solid #e2e8f0',
          padding: '0.85rem 1rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: '0.5rem',
            borderBottom: '1px solid #f1f5f9',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Receipt size={15} color="#2563eb" />
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0f172a', textTransform: 'uppercase' }}>
              Settlement
            </span>
            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: '999px',
                backgroundColor: badge.bg,
                color: badge.color,
                border: `1px solid ${badge.border}`,
              }}
            >
              {badge.label}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              title="Refresh"
              style={{
                border: '1px solid #e2e8f0',
                backgroundColor: '#f8fafc',
                borderRadius: '6px',
                padding: '4px',
                cursor: 'pointer',
                color: '#64748b',
              }}
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            </button>

            {!['DRAFT', 'CANCELLED', 'PAID'].includes(normalizedStatus) &&
              effectiveSettlementStatus !== 'PAID' &&
              balanceDue > 0 && (
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(true)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '5px 10px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: '#16a34a',
                    color: '#ffffff',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <CreditCard size={13} />
                  <span>Record Receipt</span>
                </button>
              )}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', paddingTop: '0.6rem' }}>
          <div style={{ padding: '0.5rem', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #f1f5f9' }}>
            <div style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 600 }}>Total</div>
            <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a' }}>
              ₹{Number(settlement?.total_amount ?? totalAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div style={{ padding: '0.5rem', backgroundColor: '#f0fdf4', borderRadius: '6px', border: '1px solid #dcfce7' }}>
            <div style={{ fontSize: '0.68rem', color: '#15803d', fontWeight: 600 }}>Received</div>
            <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#15803d' }}>
              ₹{totalPaid.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div style={{ padding: '0.5rem', backgroundColor: '#fffbeb', borderRadius: '6px', border: '1px solid #fef3c7' }}>
            <div style={{ fontSize: '0.68rem', color: '#a16207', fontWeight: 600 }}>Balance</div>
            <div style={{ fontSize: '0.85rem', fontWeight: 800, color: balanceDue > 0 ? '#a16207' : '#64748b' }}>
              ₹{balanceDue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </div>

      {/* Unified Vouchers */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '10px',
          border: '1px solid #e2e8f0',
          padding: '0.85rem 1rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            paddingBottom: '0.5rem',
            borderBottom: '1px solid #f1f5f9',
          }}
        >
          <Layers size={15} color="#4f46e5" />
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0f172a', textTransform: 'uppercase' }}>
            Unified Accounting Postings ({postings.length})
          </span>
        </div>

        {loading && postings.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', paddingTop: '0.5rem' }}>
            <div style={{ height: '18px', borderRadius: '6px', backgroundColor: '#f1f5f9' }} />
            <div style={{ height: '56px', borderRadius: '8px', backgroundColor: '#f8fafc' }} />
          </div>
        ) : postings.length === 0 ? (
          <div style={{ padding: '1rem 0', textAlign: 'center', fontSize: '0.75rem', color: '#94a3b8' }}>
            No canonical accounting vouchers posted yet.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.6rem' }}>
            {postings.map((v) => (
              <div
                key={v.id}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    backgroundColor: '#f8fafc',
                    padding: '0.45rem 0.65rem',
                    borderBottom: '1px solid #e2e8f0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '0.74rem', fontWeight: 800, fontFamily: 'monospace', color: '#0f172a' }}>
                        {v.voucher_number}
                      </span>
                      <span
                        style={{
                          fontSize: '0.64rem',
                          fontWeight: 700,
                          padding: '1px 6px',
                          borderRadius: '4px',
                          backgroundColor: '#e0e7ff',
                          color: '#3730a3',
                        }}
                      >
                        {v.voucher_type}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.68rem', color: '#64748b' }}>{v.narration}</div>
                  </div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#0f172a' }}>
                    ₹{Number(v.total_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.72rem' }}>
                  <tbody>
                    {(v.lines || []).map((l) => (
                      <tr key={l.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '0.35rem 0.65rem' }}>
                          <span style={{ fontWeight: 600, color: '#1e293b' }}>
                            {l.account_name || l.account_id}
                          </span>
                          {l.subledger_type && (
                            <span style={{ marginLeft: '6px', fontSize: '0.65rem', color: '#64748b' }}>
                              ({l.subledger_type}:{l.subledger_id})
                            </span>
                          )}
                        </td>
                        <td style={{ padding: '0.35rem 0.65rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '2px',
                              fontWeight: 700,
                              color: l.side === 'DEBIT' ? '#15803d' : '#2563eb',
                            }}
                          >
                            {l.side === 'DEBIT' ? <ArrowDownLeft size={11} /> : <ArrowUpRight size={11} />}
                            {l.side === 'DEBIT' ? 'Dr' : 'Cr'} ₹{Number(l.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        )}
      </div>

      <RecordSalesPaymentModal
        key={String(invoiceId)}
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        invoiceId={invoiceId}
        balanceDue={balanceDue}
        customerId={customerId}
        customerName={customerName}
        onPaymentSuccess={() => {
          loadData();
          if (onPaymentRecorded) onPaymentRecorded();
        }}
      />
    </div>
  );
};
