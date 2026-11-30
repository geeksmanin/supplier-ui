import React, { useState, useEffect, useCallback } from 'react';
import {
  CreditCard,
  Receipt,
  RefreshCw,
  Layers,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';
import {
  usePurchaseInvoices,
  InvoiceSettlementSummary,
  UnifiedVoucherPosting
} from '../../../hooks/usePurchaseInvoices';
import { RecordPaymentModal } from './RecordPaymentModal';

export interface InvoiceSettlementAndPostingsProps {
  invoiceId: string | number;
  status: string;
  totalAmount: number;
  supplierId?: string;
  supplierName?: string;
  onPaymentRecorded?: () => void;
}

export const InvoiceSettlementAndPostings: React.FC<InvoiceSettlementAndPostingsProps> = ({
  invoiceId,
  status,
  totalAmount,
  supplierId,
  supplierName,
  onPaymentRecorded,
}) => {
  const { getSettlementSummary, getUnifiedPostings } = usePurchaseInvoices();

  const [settlement, setSettlement] = useState<InvoiceSettlementSummary | null>(null);
  const [postings, setPostings] = useState<UnifiedVoucherPosting[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);

  const loadData = useCallback(async () => {
    if (!invoiceId) return;
    setLoading(true);
    try {
      const [settleRes, postRes] = await Promise.all([
        getSettlementSummary(invoiceId),
        getUnifiedPostings(invoiceId),
      ]);
      setSettlement(settleRes);
      setPostings(postRes || []);
    } catch {
      // Non-blocking fetch
    } finally {
      setLoading(false);
    }
  }, [invoiceId, getSettlementSummary, getUnifiedPostings]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const effectiveSettlementStatus = settlement?.settlement_status || (status === 'PAID' ? 'PAID' : 'UNPAID');
  const totalPaid = settlement ? settlement.paid_amount : 0;
  const balanceDue = settlement ? settlement.balance_amount : totalAmount;

  const getSettlementBadge = () => {
    switch (effectiveSettlementStatus) {
      case 'PAID':
        return {
          label: 'PAID',
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        };
      case 'PARTIALLY_PAID':
        return {
          label: 'PARTIALLY PAID',
          bg: 'bg-amber-50 text-amber-700 border-amber-200',
        };
      default:
        return {
          label: 'UNPAID',
          bg: 'bg-slate-50 text-slate-700 border-slate-200',
        };
    }
  };

  const badge = getSettlementBadge();

  return (
    <div className="space-y-4">
      {/* 1. Settlement Status & Payment Action Card */}
      <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Receipt size={16} className="text-blue-600" />
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Settlement Status
            </h4>
            <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${badge.bg}`}>
              {badge.label}
            </span>
          </div>

          {!['DRAFT', 'CANCELLED', 'PAID'].includes(status) && balanceDue > 0 && (
            <button
              type="button"
              onClick={() => setIsPaymentModalOpen(true)}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all active:scale-[0.98]"
            >
              <CreditCard size={13} />
              <span>Record Payment</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3">
          <div>
            <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">Total Billed</span>
            <span className="text-sm font-bold text-slate-800 block">
              ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">Amount Paid</span>
            <span className="text-sm font-bold text-emerald-600 block">
              ₹{totalPaid.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">Outstanding Balance</span>
            <span className={`text-sm font-bold ${balanceDue > 0 ? 'text-amber-600' : 'text-slate-600'} block`}>
              ₹{balanceDue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Unified Multi-Ledger Postings Breakdown */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers size={15} className="text-indigo-600" />
            <span className="text-xs font-bold text-slate-800">Accounting Postings & Sub-Ledgers</span>
          </div>
          <button
            type="button"
            onClick={loadData}
            title="Refresh Postings"
            className="p-1 text-slate-400 hover:text-slate-600 rounded-md transition-colors"
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        {postings.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/60 text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-2 px-3 font-semibold">Voucher #</th>
                  <th className="py-2 px-3 font-semibold">Ledger Target</th>
                  <th className="py-2 px-3 font-semibold">Account Code</th>
                  <th className="py-2 px-3 font-semibold text-center">Entry</th>
                  <th className="py-2 px-3 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {postings.map((p, idx) => {
                  const isCredit = p.entry_type === 'CREDIT';
                  return (
                    <tr key={`post-${idx}`} className="hover:bg-slate-50/50">
                      <td className="py-2 px-3 font-mono text-[11px] text-slate-600 font-medium">
                        {p.voucher_number || p.reference || '-'}
                      </td>
                      <td className="py-2 px-3">
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700">
                          {p.ledger_target}
                        </span>
                      </td>
                      <td className="py-2 px-3 font-mono text-[11px] text-slate-700 font-medium">
                        {p.account_code}
                      </td>
                      <td className="py-2 px-3 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold ${isCredit
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-blue-50 text-blue-700 border border-blue-200'
                            }`}
                        >
                          {isCredit ? <ArrowDownLeft size={10} /> : <ArrowUpRight size={10} />}
                          <span>{p.entry_type}</span>
                        </span>
                      </td>
                      <td className="py-2 px-3 text-right font-bold text-slate-800">
                        ₹{p.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-4 text-center text-xs text-slate-400">
            {['DRAFT'].includes(status)
              ? 'Postings will generate automatically across Party, Statutory Tax, and Branch ledgers upon approving this invoice.'
              : 'No accounting postings recorded yet for this invoice.'}
          </div>
        )}
      </div>

      {/* 3. Record Payment Modal Dialog */}
      <RecordPaymentModal
        key={String(invoiceId)}
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        invoiceId={invoiceId}
        initialAmount={balanceDue > 0 ? balanceDue : totalAmount}
        supplierId={supplierId}
        supplierName={supplierName}
        onSuccess={() => {
          loadData();
          onPaymentRecorded?.();
        }}
      />
    </div>
  );
};
