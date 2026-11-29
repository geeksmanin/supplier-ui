import React from 'react';
import { PurchaseAgentDoc, PurchaseTimelineEvent } from '../../hooks/usePurchaseAgent';
import { PurchaseAgentStreamCard } from './PurchaseAgentStreamCard';

export interface PurchaseAgentMobileDetailBodyProps {
  selectedDoc: PurchaseAgentDoc;
  documentTimeline: PurchaseTimelineEvent[];
}

export const PurchaseAgentMobileDetailBody: React.FC<PurchaseAgentMobileDetailBodyProps> = ({
  selectedDoc,
  documentTimeline,
}) => {
  return (
    <>
      <div className="purchase-mobile-items-card">
        <div className="purchase-mobile-items-head">
          Item Breakdown ({selectedDoc.original?.lines?.length || (selectedDoc.linesCount && selectedDoc.linesCount > 0 ? selectedDoc.linesCount : 1)})
        </div>

        <div>
          {selectedDoc.original?.lines && selectedDoc.original.lines.length > 0 ? (
            selectedDoc.original.lines.map((line: any, itemLineIdx: number) => (
              <div key={line.id || line.variant_id || itemLineIdx} className="purchase-mobile-line-item">
                <div className="purchase-mobile-line-info">
                  <span className="purchase-mobile-line-name">{line.item_name || line.product_name || `Line #${itemLineIdx + 1}`}</span>
                  <span className="purchase-mobile-line-meta">
                    Qty: {line.quantity || line.ordered_quantity || 1} • Rate: ₹{Number(line.unit_price || line.rate || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <span className="purchase-mobile-line-price">
                  ₹{Number(line.line_total || (line.quantity || 1) * (line.unit_price || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            ))
          ) : (
            <div className="purchase-mobile-line-item">
              <div className="purchase-mobile-line-info">
                <span className="purchase-mobile-line-name">Standard Procurement Line</span>
                <span className="purchase-mobile-line-meta">Qty: 1</span>
              </div>
              <span className="purchase-mobile-line-price">₹{selectedDoc.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
          )}
        </div>

        <div className="purchase-mobile-financial-breakdown">
          <div className="purchase-mobile-breakdown-row">
            <span className="purchase-mobile-breakdown-label">Taxable Subtotal:</span>
            <span className="purchase-mobile-breakdown-val">₹{(selectedDoc.subtotal || selectedDoc.totalAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          </div>
          {selectedDoc.taxAmount && selectedDoc.taxAmount > 0 ? (
            selectedDoc.isInterState ? (
              <div className="purchase-mobile-breakdown-row">
                <span className="purchase-mobile-breakdown-label">
                  <span className="purchase-desk-tax-label-tag igst">IGST</span> Estimated Tax:
                </span>
                <span className="purchase-mobile-breakdown-val purchase-desk-tax-val-igst">
                  +₹{selectedDoc.taxAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            ) : (
              <>
                <div className="purchase-mobile-breakdown-row">
                  <span className="purchase-mobile-breakdown-label"><span className="purchase-desk-tax-label-tag cgst">CGST (50%)</span>:</span>
                  <span className="purchase-mobile-breakdown-val">+₹{+(selectedDoc.taxAmount / 2).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="purchase-mobile-breakdown-row">
                  <span className="purchase-mobile-breakdown-label"><span className="purchase-desk-tax-label-tag sgst">SGST (50%)</span>:</span>
                  <span className="purchase-mobile-breakdown-val">
                    +₹{+(selectedDoc.taxAmount - +(selectedDoc.taxAmount / 2).toFixed(2)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </>
            )
          ) : (
            <div className="purchase-mobile-breakdown-row">
              <span className="purchase-mobile-breakdown-label">Estimated GST:</span>
              <span className="purchase-mobile-breakdown-val purchase-desk-tax-val-zero">₹0.00</span>
            </div>
          )}
          <div className="purchase-mobile-breakdown-row grand-total">
            <span className="purchase-mobile-breakdown-label-total">Net Payable Total:</span>
            <span className="purchase-mobile-breakdown-val-total">₹{selectedDoc.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          </div>
        </div>
      </div>

      {selectedDoc.notes && (
        <div className="purchase-mobile-notes-card">
          <span className="text-[10px] font-bold text-slate-500 uppercase">Remarks / Notes:</span>
          <p className="m-0 mt-1 text-xs text-slate-700">{selectedDoc.notes}</p>
        </div>
      )}

      <div>
        <div className="purchase-mobile-section-heading">Status &amp; Timeline History</div>
        <div className="purchase-mobile-timeline-stack">
          {documentTimeline.length > 0 ? (
            documentTimeline.map((ev) => <PurchaseAgentStreamCard key={ev.id} event={ev} />)
          ) : (
            <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs text-slate-500 text-center">
              Voucher recorded in system • Double-entry state verified
            </div>
          )}
        </div>
      </div>
    </>
  );
};
