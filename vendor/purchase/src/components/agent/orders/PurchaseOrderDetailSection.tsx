import React from 'react';
import { CheckCircle, PackageCheck, Ban } from 'lucide-react';
import { PurchaseOrder3DIcon } from '@geeksman/core-ui';
import { PurchaseAgentDoc } from '../../../hooks/usePurchaseAgent';
import { getStatusBadgeStyle } from '../../../hooks/usePurchaseAgentWorkspace';

export interface PurchaseOrderDetailSectionProps {
  selectedDoc: PurchaseAgentDoc;
  approvePO: (id: string) => void;
  directArrivePO: (id: string) => void;
  cancelPO: (id: string) => void;
}

export const PurchaseOrderDetailSection: React.FC<PurchaseOrderDetailSectionProps> = ({
  selectedDoc,
  approvePO,
  directArrivePO,
  cancelPO,
}) => {
  return (
    <div className="h-full flex flex-col bg-white overflow-y-auto">
      <div className="p-5 border-b border-slate-200 bg-white">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center p-1">
              <PurchaseOrder3DIcon size={32} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 tracking-tight">{selectedDoc.docNumber}</h2>
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${getStatusBadgeStyle(selectedDoc.status)}`}>
                  {selectedDoc.status}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Supplier: <strong className="text-slate-800">{selectedDoc.supplierName}</strong> • {new Date(selectedDoc.date).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {selectedDoc.status === 'DRAFT' && (
              <button
                onClick={() => approvePO(selectedDoc.id)}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all"
              >
                <CheckCircle size={14} />
                <span>Approve PO</span>
              </button>
            )}

            {['APPROVED', 'CONFIRMED'].includes(selectedDoc.status) && (
              <button
                onClick={() => directArrivePO(selectedDoc.id)}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all"
              >
                <PackageCheck size={14} />
                <span>Direct Inward Stock</span>
              </button>
            )}

            {!['CANCELLED', 'VOID'].includes(selectedDoc.status) && (
              <button
                onClick={() => cancelPO(selectedDoc.id)}
                className="px-3 py-1.5 text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all"
              >
                <Ban size={13} />
                <span>Cancel</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">Total Amount</span>
            <span className="text-lg font-bold text-slate-900 mt-1 block">
              {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(selectedDoc.totalAmount)}
            </span>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">Line Items</span>
            <span className="text-lg font-bold text-slate-900 mt-1 block">
              {selectedDoc.linesCount ?? selectedDoc.original?.lines?.length ?? 1} Items
            </span>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">Order Status</span>
            <span className="text-lg font-bold text-emerald-600 mt-1 block">{selectedDoc.status}</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Order Line Items</span>
            <span className="text-[11px] text-slate-500">Live Trade Engine Breakdown</span>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-4 font-semibold">#</th>
                <th className="py-2.5 px-4 font-semibold">SKU / Item</th>
                <th className="py-2.5 px-4 font-semibold text-right">Quantity</th>
                <th className="py-2.5 px-4 font-semibold text-right">Unit Rate</th>
                <th className="py-2.5 px-4 font-semibold text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {selectedDoc.original?.lines && selectedDoc.original.lines.length > 0 ? (
                selectedDoc.original.lines.map((ln: any, idx: number) => (
                  <tr key={ln.id || ln.variant_id || idx} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-4 text-slate-400">{idx + 1}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-800">
                      <div>{ln.item_name || ln.variant_name || 'Catalogue Item'}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{ln.sku || ln.sku_code || ''}</div>
                    </td>
                    <td className="py-2.5 px-4 text-right text-slate-700 font-semibold">{ln.quantity ?? ln.ordered_quantity ?? 1}</td>
                    <td className="py-2.5 px-4 text-right text-slate-700">₹{(ln.unit_price ?? ln.unit_cost ?? 0).toFixed(2)}</td>
                    <td className="py-2.5 px-4 text-right font-bold text-slate-900">
                      ₹{(ln.line_total ?? ((ln.quantity || 1) * (ln.unit_price || 0))).toFixed(2)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-slate-400 text-xs">
                    Standard Procurement Voucher • Total: ₹{selectedDoc.totalAmount.toFixed(2)}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {selectedDoc.notes && (
          <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 text-xs text-amber-900">
            <strong className="block mb-1">Procurement Notes:</strong>
            {selectedDoc.notes}
          </div>
        )}
      </div>
    </div>
  );
};
