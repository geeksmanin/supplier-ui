import React from 'react';
import {
  FastVoucherEntryLayout,
  FastVoucherEntryLayoutProps,
  FastPayment,
  ConfirmModal,
} from '@geeksman/core-ui';
import { OrganisationSelect } from '@geeksman/contacts';
import { ProductVariantMatrixModal } from '@geeksman/catalogue';
import { buildCreatePurchaseInvoicePayload } from '../../hooks/usePurchaseInvoices';
import type { usePurchaseInvoiceFastForm } from '../../hooks/usePurchaseInvoiceFastForm';
import { Calendar, FileText, Hash } from 'lucide-react';
import { InvoiceSettlementAndPostings } from '../agent/invoices/InvoiceSettlementAndPostings';

const SUPPLIER_BASE_FILTER = Object.freeze({ organisationType: 'supplier', status: 'ACTIVE' });

export interface PurchaseInvoiceFastFormPageMobileProps {
  form: ReturnType<typeof usePurchaseInvoiceFastForm>;
}

export const PurchaseInvoiceFastFormPageMobile: React.FC<PurchaseInvoiceFastFormPageMobileProps> = ({ form }) => {
  void buildCreatePurchaseInvoicePayload;

  const renderMoreDetailsDrawer = (_isOpen: boolean, onClose: () => void) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%', padding: '12px' }}>
      <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#1e293b' }}>
          Invoice Details & Terms
        </h3>
        <p style={{ margin: '4px 0 0 0', fontSize: '0.75rem', color: '#64748b' }}>
          Vendor billing number, due date, and purchase references
        </p>
      </div>

      <div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
          <Hash size={14} /> Vendor Bill / Invoice No. *
        </label>
        <input
          type="text"
          value={form.vendorInvoiceNumber}
          onChange={(e) => form.setVendorInvoiceNumber(e.target.value)}
          placeholder="e.g. INV-2026-0891"
          style={{
            width: '100%',
            padding: '8px 10px',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            fontSize: '0.85rem',
            outline: 'none',
          }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
            <Calendar size={14} /> Invoice Date *
          </label>
          <input
            type="date"
            value={form.invoiceDate}
            onChange={(e) => form.setInvoiceDate(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 10px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              fontSize: '0.85rem',
              outline: 'none',
            }}
          />
        </div>
        <div>
          <label
            htmlFor="pi-drawer-entry-date-mobile"
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}
          >
            <Calendar size={14} /> Entry Date *
          </label>
          <input
            id="pi-drawer-entry-date-mobile"
            type="date"
            aria-label="Entry Date"
            value={form.entryDate}
            onChange={(e) => form.setEntryDate(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 10px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              fontSize: '0.85rem',
              outline: 'none',
            }}
          />
        </div>
      </div>

      <div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
          <Calendar size={14} /> Due Date
        </label>
        <input
          type="date"
          value={form.dueDate}
          onChange={(e) => form.setDueDate(e.target.value)}
          style={{
            width: '100%',
            padding: '8px 10px',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            fontSize: '0.85rem',
            outline: 'none',
          }}
        />
      </div>

      <div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
          <FileText size={14} /> Internal Notes / Terms
        </label>
        <textarea
          rows={3}
          value={form.notes}
          onChange={(e) => form.setNotes(e.target.value)}
          placeholder="Payment terms, delivery challan reference, freight notes..."
          style={{
            width: '100%',
            padding: '8px 10px',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            fontSize: '0.85rem',
            outline: 'none',
            resize: 'vertical',
          }}
        />
      </div>

      <div style={{ padding: '8px 10px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={form.autoConfirm}
            onChange={(e) => form.setAutoConfirm(e.target.checked)}
            style={{ width: 16, height: 16, cursor: 'pointer' }}
          />
          <span>Inward Stock & Post Vouchers on Save (Auto-Confirm)</span>
        </label>
        <p style={{ margin: '4px 0 0 24px', fontSize: '0.72rem', color: '#64748b' }}>
          Automatically generates inventory stock-in movements and commercial financial ledger vouchers upon saving.
        </p>
      </div>

      {!form.isEditMode && form.autoConfirm && (
        <div style={{ marginTop: '0.5rem', borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
          <FastPayment
            variant="inline"
            direction="OUTFLOW"
            title="Immediate Supplier Payment (Optional)"
            partyType="SUPPLIER"
            partyName={form.selectedSupplier?.label || 'Supplier'}
            allowedModes={['CREDIT', 'CASH', 'BANK', 'UPI', 'CARD', 'CHEQUE', 'SPLIT']}
            defaultMode="CREDIT"
            totalDue={form.computedSummary.grand_total}
            branchBankAccounts={form.branchBankAccounts}
            partyBankAccounts={form.supplierBankAccounts}
            branchBanksLoading={form.branchBanksLoading}
            partyBanksLoading={form.supplierBanksLoading}
            onChange={form.setImmediatePayment}
          />
        </div>
      )}

      {form.isEditMode && form.id && (
        <div style={{ marginTop: '0.5rem', borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
          <InvoiceSettlementAndPostings
            invoiceId={form.id}
            status={form.status || 'DRAFT'}
            totalAmount={form.computedSummary.grand_total}
            supplierId={form.selectedSupplier?.value}
            supplierName={form.selectedSupplier?.label}
          />
        </div>
      )}

      <button
        type="button"
        onClick={onClose}
        style={{
          marginTop: 'auto',
          padding: '10px',
          borderRadius: '8px',
          backgroundColor: '#2563eb',
          color: '#ffffff',
          fontWeight: 700,
          fontSize: '0.85rem',
          border: 'none',
          cursor: 'pointer',
        }}
      >
        Done (Esc)
      </button>
    </div>
  );

  const layoutProps: FastVoucherEntryLayoutProps = {
    layoutMode: 'card',
    voucherType: 'PURCHASE_INVOICE',
    documentTitle: form.isEditMode ? 'Edit Purchase Invoice' : 'New Purchase Invoice',
    voucherNumber: form.vendorInvoiceNumber || 'INV-NEW',
    showExpectedInvoiceAmount: true,
    expectedInvoiceAmount: form.expectedInvoiceAmount,
    onExpectedInvoiceAmountChange: form.setExpectedInvoiceAmount,
    ...(!form.isEditMode && form.documentSeries?.seriesList?.length
      ? {
          seriesList: form.documentSeries.seriesList,
          selectedSeriesCode: form.documentSeries.selectedSeriesCode,
          onSeriesChange: (s: any) => form.documentSeries?.selectSeriesById(s.id),
        }
      : {}),
    voucherDate: form.invoiceDate,
    onVoucherDateChange: form.setInvoiceDate,
    entryDate: form.entryDate,
    onEntryDateChange: form.setEntryDate,
    status: form.status || 'DRAFT',
    partyConfig: form.partyConfig,
    catalogConfig: form.catalogConfig,
    batchMode: 'create',
    pricingConfig: {
      mode: 'last_purchase_price',
      allowRateOverride: true,
    },
    selectedParty: form.selectedSupplier,
    onPartySelect: form.setSelectedSupplier,
    renderPartySelect: ({ selectedParty, onPartySelect }) => (
      <OrganisationSelect
        value={selectedParty?.value ? String(selectedParty.value) : ''}
        baseFilter={SUPPLIER_BASE_FILTER}
        allowCreate={true}
        showCreateButton={true}
        onChange={(val, org: any) => {
          if (!val) {
            onPartySelect?.(null);
            return;
          }
          if (org && !Array.isArray(org)) {
            onPartySelect?.({
              value: String(org.id),
              label: org.name || org.display_name || `Supplier #${org.id}`,
              gstin: org.gstin || org.tax_number,
              phone: org.phone || org.primary_contact_phone,
              state: org.state || org.billing_address?.state,
              state_code: org.state_code,
              meta: org,
            });
          }
        }}
        placeholder="Search supplier by name, GSTIN [F2]..."
        variant="filter"
        style={{ minHeight: '34px', fontSize: '0.82rem', width: '100%' }}
      />
    ),
    items: form.items,
    onAddItem: form.handleAddItem,
    onAddItems: form.handleAddItems,
    onUpdateItem: form.handleUpdateItem,
    onRemoveItem: form.handleRemoveItem,
    summary: form.computedSummary,
    documentDiscountAmount: form.documentDiscountAmount,
    documentDiscountPercent: form.documentDiscountPercent,
    onDocumentDiscountChange: (amt, pct) => {
      form.setDocumentDiscountAmount(amt);
      form.setDocumentDiscountPercent(pct);
    },
    shippingCharges: form.shippingCharges,
    onShippingChargesChange: form.setShippingCharges,
    otherCharges: form.otherCharges,
    onOtherChargesChange: form.setOtherCharges,
    isRoundOffEnabled: form.isRoundOffEnabled,
    onRoundOffToggle: form.setIsRoundOffEnabled,
    onSave: form.handleSave,
    onCancel: form.handleCancel,
    isDirty: form.hasUnsavedChanges,
    isSaving: form.loading,
    headerExtraActions: (
      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 600, color: '#334155', cursor: 'pointer', backgroundColor: '#f1f5f9', padding: '4px 10px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
        <input
          type="checkbox"
          checked={form.autoConfirm}
          onChange={(e) => form.setAutoConfirm(e.target.checked)}
          style={{ cursor: 'pointer' }}
        />
        <span>Inward Stock on Save</span>
      </label>
    ),
    saveButtonLabel: form.isEditMode
      ? form.autoConfirm ? 'Update & Confirm Invoice (F10)' : 'Update Purchase Invoice (F10)'
      : form.autoConfirm ? 'Create & Inward Stock (F10)' : 'Save as Draft (F10)',
    enableBillParking: true,
    onClearForm: form.handleClearForm,
    draftKey: 'pi-new-fast-draft',
    isEdit: form.isEditMode,
    moreDetails: {
      vendorInvoiceNumber: form.vendorInvoiceNumber,
      entryDate: form.entryDate,
      dueDate: form.dueDate,
      notes: form.notes,
      purchaseOrderId: form.purchaseOrderId,
      purchaseOrderNumber: form.purchaseOrderNumber,
      autoConfirm: form.autoConfirm,
    },
    onRestoreDraft: (draft) => {
      if (draft.selectedParty) form.setSelectedSupplier(draft.selectedParty);
      if (draft.voucherDate) form.setInvoiceDate(draft.voucherDate);
      if (Array.isArray(draft.items)) form.handleAddItems(draft.items);
      if (draft.moreDetails) {
        if (draft.moreDetails.vendorInvoiceNumber) form.setVendorInvoiceNumber(draft.moreDetails.vendorInvoiceNumber);
        if (draft.moreDetails.entryDate) form.setEntryDate(draft.moreDetails.entryDate);
        if (draft.moreDetails.dueDate) form.setDueDate(draft.moreDetails.dueDate);
        if (draft.moreDetails.notes) form.setNotes(draft.moreDetails.notes);
        if (draft.moreDetails.purchaseOrderId) form.setPurchaseOrderId(draft.moreDetails.purchaseOrderId);
        if (draft.moreDetails.purchaseOrderNumber) form.setPurchaseOrderNumber(draft.moreDetails.purchaseOrderNumber);
        if (typeof draft.moreDetails.autoConfirm === 'boolean') form.setAutoConfirm(draft.moreDetails.autoConfirm);
      }
      if (draft.documentDiscountAmount) form.setDocumentDiscountAmount(draft.documentDiscountAmount);
      if (draft.documentDiscountPercent) form.setDocumentDiscountPercent(draft.documentDiscountPercent);
      if (draft.shippingCharges) form.setShippingCharges(draft.shippingCharges);
      if (draft.otherCharges) form.setOtherCharges(draft.otherCharges);
      if (draft.isRoundOffEnabled !== undefined) form.setIsRoundOffEnabled(draft.isRoundOffEnabled);
    },
    moreDetailsBadgeCount: form.moreDetailsCount,
    renderMoreDetailsDrawer: renderMoreDetailsDrawer,
    renderVariantMatrix: ({ isOpen, product, onClose, onAddVariants }) => (
      <ProductVariantMatrixModal
        key={product?.id || product?.ProductID || 'matrix'}
        isOpen={isOpen}
        product={product}
        onClose={onClose}
        onAddVariants={onAddVariants}
      />
    ),
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: 0, overflow: 'hidden' }}>
      <FastVoucherEntryLayout {...layoutProps} />
      <ConfirmModal
        key={form.invMismatchConfirm ? `inv-mismatch-${form.invMismatchConfirm.enteredAmount}-${form.invMismatchConfirm.calculatedTotal}` : 'inv-mismatch-closed'}
        isOpen={Boolean(form.invMismatchConfirm)}
        title="Bill Value Difference"
        message={
          form.invMismatchConfirm
            ? `Entered Inv Amount (₹${form.invMismatchConfirm.enteredAmount.toFixed(2)}) differs from Calculated Bill Total (₹${form.invMismatchConfirm.calculatedTotal.toFixed(2)}). Do you want to continue?`
            : ''
        }
        confirmText="Yes, Continue"
        cancelText="No, Review"
        variant="primary"
        onConfirm={form.confirmInvMismatchSubmit}
        onCancel={form.cancelInvMismatchSubmit}
      />
    </div>
  );
};
