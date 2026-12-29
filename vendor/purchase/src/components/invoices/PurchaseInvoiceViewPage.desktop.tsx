import React from 'react';
import {
  FastVoucherViewLayoutDesktop,
  ConfirmModal
} from '@geeksman/core-ui';
import type { UsePurchaseInvoiceViewReturn } from '../../hooks/usePurchaseInvoiceView';
import { RecordPaymentModal } from '../agent/invoices/RecordPaymentModal';

export interface PurchaseInvoiceViewPageDesktopProps {
  view: UsePurchaseInvoiceViewReturn;
}

export const PurchaseInvoiceViewPageDesktop: React.FC<PurchaseInvoiceViewPageDesktopProps> = ({ view }) => {
  const {
    id,
    invoice,
    settlement,
    postings,
    stockMap,
    activeTab,
    setActiveTab,
    loading,
    balanceDue,
    amountPaid,
    isPaymentModalOpen,
    setIsPaymentModalOpen,
    confirmCancelOpen,
    setConfirmCancelOpen,
    handleBack,
    handleEdit,
    handleApprove,
    handleCancel,
    handlePaymentSuccess,
  } = view;

  if (loading && !invoice) {
    return (
      <div style={{ width: '100%', boxSizing: 'border-box', padding: '1.25rem 2rem', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ height: '72px', backgroundColor: '#e2e8f0', borderRadius: '12px' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
          <div style={{ height: '140px', backgroundColor: '#e2e8f0', borderRadius: '12px' }} />
          <div style={{ height: '140px', backgroundColor: '#e2e8f0', borderRadius: '12px' }} />
          <div style={{ height: '140px', backgroundColor: '#e2e8f0', borderRadius: '12px' }} />
        </div>
        <div style={{ height: '220px', backgroundColor: '#e2e8f0', borderRadius: '12px' }} />
      </div>
    );
  }

  if (!invoice) {
    return (
      <div style={{ padding: '32px', textAlign: 'center', maxWidth: '400px', margin: '60px auto' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>Invoice Not Found</h3>
        <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>The requested purchase invoice could not be retrieved.</p>
        <button
          type="button"
          onClick={handleBack}
          style={{
            padding: '8px 16px',
            backgroundColor: '#f1f5f9',
            border: '1px solid #cbd5e1',
            borderRadius: '8px',
            color: '#334155',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Back to Invoices
        </button>
      </div>
    );
  }

  const status = invoice.status || 'DRAFT';
  const isDraft = status === 'DRAFT';
  const isCancelled = status === 'CANCELLED';
  const settlementStatus = settlement?.settlement_status || (balanceDue <= 0 ? 'PAID' : amountPaid > 0 ? 'PARTIALLY_PAID' : 'UNPAID');

  return (
    <>
      <FastVoucherViewLayoutDesktop
        voucherType="PURCHASE_INVOICE"
        documentTitle="Purchase Invoice"
        documentNumber={invoice.document_number || id}
        status={status}
        settlementStatus={settlementStatus}
        party={{
          name: invoice.supplier_name || '—',
          id: invoice.supplier_id,
          role: 'supplier',
        }}
        dates={{
          invoiceDate: invoice.invoice_date,
          documentDate: invoice.document_date,
          dueDate: invoice.due_date,
          createdAt: invoice.created_at,
        }}
        reference={{
          vendorBillNumber: invoice.vendor_invoice_number,
          purchaseOrderNumber: invoice.purchase_order_number,
          branchCode: (invoice as any).business_code || (invoice as any).branch_code || 'HQ',
          currencyCode: invoice.currency_code || 'INR',
        }}
        summary={{
          subtotal: invoice.subtotal || 0,
          discountAmount: invoice.discount_amount || 0,
          taxAmount: invoice.tax_amount || 0,
          shippingCharges: invoice.shipping_amount || 0,
          otherCharges: (invoice as any).other_charges || 0,
          roundOff: invoice.rounding_amount || 0,
          grandTotal: invoice.total_amount || 0,
          paidAmount: amountPaid,
          balanceDue: balanceDue,
        }}
        items={(invoice.lines || []).map((l) => ({
          id: l.id,
          itemName: l.item_name || 'Item',
          itemCode: l.item_code,
          sku: l.sku,
          hsnCode: l.hsn_code,
          quantity: l.quantity,
          freeQty: Number(l.free_qty || 0),
          currentStock: stockMap[String(l.variant_id || l.product_id)],
          uom: l.uom,
          unitPrice: l.unit_price,
          taxAmount: l.tax_amount,
          lineTotal: l.line_total,
          batchNumber: l.batch_number,
          expiryDate: l.expiry_date,
        }))}
        postings={postings}
        loading={false}
        activeLedgerTab={activeTab}
        onLedgerTabChange={setActiveTab}
        onBack={handleBack}
        onEdit={handleEdit}
        onApprove={isDraft ? handleApprove : undefined}
        onCancel={!isCancelled ? () => setConfirmCancelOpen(true) : undefined}
        onRecordPayment={!isDraft && !isCancelled && balanceDue > 0 ? () => setIsPaymentModalOpen(true) : undefined}
      />

      {/* Payment Recording Modal Dialog */}
      <RecordPaymentModal
        key={String(id)}
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        invoiceId={id}
        initialAmount={balanceDue > 0 ? balanceDue : invoice.total_amount}
        supplierId={invoice.supplier_id}
        supplierName={invoice.supplier_name}
        onSuccess={handlePaymentSuccess}
      />

      {/* Cancellation Confirmation Modal */}
      {confirmCancelOpen && (
        <ConfirmModal
          isOpen={true}
          title="Cancel Purchase Invoice"
          message={`Are you sure you want to cancel purchase invoice #${invoice.document_number || id}? This will void associated vouchers.`}
          onConfirm={handleCancel}
          onCancel={() => setConfirmCancelOpen(false)}
        />
      )}
    </>
  );
};
