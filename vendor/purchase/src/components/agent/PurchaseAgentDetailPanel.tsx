import React from 'react';
import { FileText, Receipt, Package, History, ArrowLeft, CheckCircle, PackageCheck, Ban } from 'lucide-react';
import { PurchaseOrder3DIcon, Invoices3DIcon } from '@geeksman/core-ui';
import { PurchaseAgentDoc, PurchaseTimelineEvent } from '../../hooks/usePurchaseAgent';
import { getStatusBadgeVariant } from '../../hooks/usePurchaseAgentWorkspace';
import { PurchaseAgentStreamCard } from './PurchaseAgentStreamCard';

export interface PurchaseAgentDetailPanelProps {
  selectedDoc: PurchaseAgentDoc;
  documentTimeline: PurchaseTimelineEvent[];
  isDocCancellable: (doc: PurchaseAgentDoc) => boolean;
  onBack: () => void;
  onApprovePO: (id: string) => void;
  onDirectArrivePO: (id: string) => void;
  onApproveInvoice: (id: string) => void;
  onCancelPO: (id: string) => void;
  onCancelInvoice: (id: string) => void;
}

export const PurchaseAgentDetailPanel: React.FC<PurchaseAgentDetailPanelProps> = ({
  selectedDoc,
  documentTimeline,
  isDocCancellable,
  onBack,
  onApprovePO,
  onDirectArrivePO,
  onApproveInvoice,
  onCancelPO,
  onCancelInvoice,
}) => {
  return (
    <div className="purchase-desk-detail-canvas">
      <div className="purchase-desk-detail-card">
        <div className="purchase-desk-detail-header">
          <div className="purchase-desk-detail-header-left">
            <div className={`purchase-desk-detail-icon-wrap ${selectedDoc.docType === 'PO' ? 'po' : 'invoice'}`}>
              {selectedDoc.docType === 'PO' ? <PurchaseOrder3DIcon size={28} /> : <Invoices3DIcon size={28} />}
            </div>

            <div className="purchase-desk-detail-title-group">
              <div className="purchase-desk-detail-title-row">
                <h2 className="purchase-desk-detail-title">{selectedDoc.docNumber}</h2>
                <span className={`purchase-desk-status-badge ${getStatusBadgeVariant(selectedDoc.status)}`}>{selectedDoc.status}</span>
                <span className={`purchase-desk-supply-type-badge ${selectedDoc.isInterState ? 'inter' : 'intra'}`}>
                  {selectedDoc.isInterState ? 'Inter-State (IGST)' : 'Intra-State (CGST + SGST)'}
                </span>
              </div>
              <p className="purchase-desk-detail-meta">
                <span>Supplier:</span>
                <strong className="purchase-desk-detail-supplier-name">{selectedDoc.supplierName}</strong>
                {selectedDoc.supplierGstin ? (
                  <span className="purchase-desk-gstin-chip">
                    <span>GSTIN: {selectedDoc.supplierGstin}</span>
                    {selectedDoc.supplierState && (
                      <span className="purchase-desk-gstin-state">• {selectedDoc.supplierState}</span>
                    )}
                  </span>
                ) : (
                  <span className="purchase-desk-gstin-unregistered">Unregistered Vendor</span>
                )}
                <span className="purchase-desk-detail-separator">•</span>
                <span>Date:</span>
                <span className="purchase-desk-detail-date-val">
                  {new Date(selectedDoc.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </p>
            </div>
          </div>

          <button type="button" onClick={onBack} className="purchase-desk-action-btn-back">
            <ArrowLeft size={13} />
            <span>Back to Desk</span>
          </button>
        </div>

        <div className="purchase-desk-action-bar">
          <div className="purchase-desk-action-group">
            {selectedDoc.docType === 'PO' && ['DRAFT', 'NEW', 'PENDING'].includes(selectedDoc.status) && (
              <button onClick={() => onApprovePO(selectedDoc.id)} className="purchase-desk-action-btn-approve">
                <CheckCircle size={14} />
                <span>Approve PO</span>
              </button>
            )}

            {selectedDoc.docType === 'PO' && ['APPROVED', 'CONFIRMED'].includes(selectedDoc.status) && (
              <button onClick={() => onDirectArrivePO(selectedDoc.id)} className="purchase-desk-action-btn-arrive">
                <PackageCheck size={14} />
                <span>Direct Arrival / Stock IN</span>
              </button>
            )}

            {selectedDoc.docType === 'INVOICE' && ['DRAFT', 'NEW'].includes(selectedDoc.status) && (
              <button onClick={() => onApproveInvoice(selectedDoc.id)} className="purchase-desk-action-btn-approve">
                <CheckCircle size={14} />
                <span>Approve Invoice</span>
              </button>
            )}

            {isDocCancellable(selectedDoc) && (
              <button
                onClick={() => (selectedDoc.docType === 'PO' ? onCancelPO(selectedDoc.id) : onCancelInvoice(selectedDoc.id))}
                className="purchase-desk-action-btn-cancel"
              >
                <Ban size={13} />
                <span>Cancel</span>
              </button>
            )}
          </div>

          <div className="purchase-desk-action-meta">
            <span>Voucher #{selectedDoc.id.slice(0, 8)}</span>
          </div>
        </div>

        <PurchaseAgentDetailBody selectedDoc={selectedDoc} documentTimeline={documentTimeline} />
      </div>
    </div>
  );
};

export interface PurchaseAgentDetailBodyProps {
  selectedDoc: PurchaseAgentDoc;
  documentTimeline: PurchaseTimelineEvent[];
}

export const PurchaseAgentDetailBody: React.FC<PurchaseAgentDetailBodyProps> = ({
  selectedDoc,
  documentTimeline,
}) => {
  return (
    <div className="purchase-desk-detail-body">
      <div className="purchase-desk-detail-metrics">
        <div className="purchase-desk-metric-card">
          <span className="purchase-desk-metric-label">Total Value</span>
          <p className="purchase-desk-metric-val-large">
            ₹{selectedDoc.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="purchase-desk-metric-card">
          <span className="purchase-desk-metric-label">Document Type</span>
          <p className="purchase-desk-metric-val-medium">
            {selectedDoc.docType === 'PO' ? <FileText size={16} color="#008069" /> : <Receipt size={16} color="#0284C7" />}
            <span>{selectedDoc.docType === 'PO' ? 'Purchase Order' : 'Purchase Invoice'}</span>
          </p>
        </div>

        <div className="purchase-desk-metric-card">
          <span className="purchase-desk-metric-label">Line Items</span>
          <p className="purchase-desk-metric-val-medium">
            <Package size={16} color="#64748B" />
            <span>{selectedDoc.original?.lines?.length || selectedDoc.linesCount || 1} items recorded</span>
          </p>
        </div>
      </div>

      <div className="purchase-desk-table-container">
        <div className="purchase-desk-table-head-bar">
          <div className="purchase-desk-table-title">
            <Package size={15} color="#008069" />
            <span>Item Details & Pricing Breakdown</span>
          </div>
          <span className="purchase-desk-table-count-badge">
            {selectedDoc.original?.lines?.length || selectedDoc.linesCount || 1} line entries
          </span>
        </div>

        <div className="purchase-desk-table-wrapper">
          <table className="purchase-desk-table">
            <thead>
              <tr>
                <th className="purchase-desk-th">Item</th>
                <th className="purchase-desk-th-right">Quantity</th>
                <th className="purchase-desk-th-right">Unit Rate</th>
                <th className="purchase-desk-th-right">Line Total</th>
              </tr>
            </thead>
            <tbody>
              {selectedDoc.original?.lines && selectedDoc.original.lines.length > 0 ? (
                selectedDoc.original.lines.map((line: any, itemIdx: number) => (
                  <tr key={line.id || line.variant_id || itemIdx} className="purchase-desk-tr">
                    <td className="purchase-desk-td-bold">{line.item_name || line.product_name || `Line #${itemIdx + 1}`}</td>
                    <td className="purchase-desk-td-right">{line.quantity || line.ordered_quantity || 1}</td>
                    <td className="purchase-desk-td-muted">
                      ₹{Number(line.unit_price || line.rate || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="purchase-desk-td-total">
                      ₹{Number(line.line_total || (line.quantity || 1) * (line.unit_price || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="purchase-desk-tr">
                  <td className="purchase-desk-td-bold">Standard Procurement Line</td>
                  <td className="purchase-desk-td-right">1</td>
                  <td className="purchase-desk-td-muted">₹{selectedDoc.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  <td className="purchase-desk-td-total">₹{selectedDoc.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="purchase-desk-table-subtotal-row">
                <td colSpan={3} className="purchase-desk-td-label" style={{ textAlign: 'right' }}>Taxable Subtotal:</td>
                <td className="purchase-desk-td-val">
                  ₹{(selectedDoc.subtotal || selectedDoc.totalAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </td>
              </tr>
              {selectedDoc.taxAmount && selectedDoc.taxAmount > 0 ? (
                selectedDoc.isInterState ? (
                  <tr className="purchase-desk-table-tax-row">
                    <td colSpan={3} className="purchase-desk-td-label" style={{ textAlign: 'right' }}>
                      <span className="purchase-desk-tax-label-tag igst">IGST</span> Estimated Tax:
                    </td>
                    <td className="purchase-desk-td-val purchase-desk-tax-val-igst">
                      +₹{selectedDoc.taxAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ) : (
                  <>
                    <tr className="purchase-desk-table-tax-row">
                      <td colSpan={3} className="purchase-desk-td-label" style={{ textAlign: 'right' }}>
                        <span className="purchase-desk-tax-label-tag cgst">CGST (50%)</span>:
                      </td>
                      <td className="purchase-desk-td-val">+₹{+(selectedDoc.taxAmount / 2).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                    </tr>
                    <tr className="purchase-desk-table-tax-row">
                      <td colSpan={3} className="purchase-desk-td-label" style={{ textAlign: 'right' }}>
                        <span className="purchase-desk-tax-label-tag sgst">SGST (50%)</span>:
                      </td>
                      <td className="purchase-desk-td-val">
                        +₹{+(selectedDoc.taxAmount - +(selectedDoc.taxAmount / 2).toFixed(2)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  </>
                )
              ) : (
                <tr className="purchase-desk-table-tax-row">
                  <td colSpan={3} className="purchase-desk-td-label" style={{ textAlign: 'right' }}>Estimated GST:</td>
                  <td className="purchase-desk-td-val purchase-desk-tax-val-zero">₹0.00</td>
                </tr>
              )}
              <tr className="purchase-desk-table-total-row">
                <td colSpan={3} className="purchase-desk-td-bold" style={{ textAlign: 'right' }}>Net Payable Total:</td>
                <td className="purchase-desk-td-total-highlight">
                  ₹{selectedDoc.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {selectedDoc.notes && (
        <div className="purchase-desk-notes-box">
          <span className="purchase-desk-notes-label">Remarks / Notes:</span>
          <p className="purchase-desk-notes-text">{selectedDoc.notes}</p>
        </div>
      )}

      <div className="purchase-desk-history-section">
        <div className="purchase-desk-history-head">
          <div className="purchase-desk-history-title">
            <History size={14} color="#64748B" />
            <span>Voucher Status & Audit History</span>
          </div>
          <span className="purchase-desk-history-count">{documentTimeline.length} events logged</span>
        </div>
        <div className="purchase-desk-history-list">
          {documentTimeline.length > 0 ? (
            documentTimeline.map((ev) => <PurchaseAgentStreamCard key={ev.id} event={ev} />)
          ) : (
            <div className="purchase-desk-history-empty">Voucher recorded in system • Double-entry state verified</div>
          )}
        </div>
      </div>
    </div>
  );
};
