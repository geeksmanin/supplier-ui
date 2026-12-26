import React from 'react';
import { FastVoucherEntryLayout, FastPayment, Select } from '@geeksman/core-ui';
import { OrganisationSelect } from '@geeksman/contacts';
import { ProductVariantMatrixModal } from '@geeksman/catalogue';
import { LayoutTemplate, Calendar, CreditCard, FileText, Hash, MapPin } from 'lucide-react';
import type { useSalesOrderFastForm } from '../hooks/useSalesOrderFastForm';

const CUSTOMER_BASE_FILTER = Object.freeze({ organisationType: 'customer', status: 'ACTIVE' });

export interface SalesOrderFastFormPageDesktopProps {
  form: ReturnType<typeof useSalesOrderFastForm>;
}

const fieldLabelStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  fontSize: '0.8rem',
  fontWeight: 700,
  color: '#334155',
  marginBottom: '6px',
};

const fieldInputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  borderRadius: '6px',
  border: '1.5px solid #cbd5e1',
  fontSize: '0.875rem',
  outline: 'none',
  boxSizing: 'border-box',
};

export const SalesOrderFastFormPageDesktop: React.FC<SalesOrderFastFormPageDesktopProps> = ({ form }) => {
  const renderMoreDetailsDrawer = (isOpen: boolean, onClose: () => void) => {
    if (!isOpen) return null;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '0.25rem' }}>
        <div>
          <label style={fieldLabelStyle}>
            <Hash size={14} color="#2563eb" />
            {form.isInvoice ? 'Invoice Number' : 'Sales Order Number'}
          </label>
          <input
            type="text"
            value={form.docNumber}
            onChange={(e) => form.setDocNumber(e.target.value)}
            placeholder="Auto-generated if left blank"
            style={fieldInputStyle}
          />
        </div>

        <div>
          <label style={fieldLabelStyle}>
            <Calendar size={14} color="#2563eb" />
            {form.isInvoice ? 'Due Date' : 'Expected Delivery Date'}
          </label>
          <input
            type="date"
            value={form.dueDate}
            onChange={(e) => form.setDueDate(e.target.value)}
            style={fieldInputStyle}
          />
        </div>

        <div>
          <label style={fieldLabelStyle}>
            <CreditCard size={14} color="#2563eb" />
            Payment Terms
          </label>
          <input
            type="text"
            value={form.paymentTerms}
            onChange={(e) => form.setPaymentTerms(e.target.value)}
            placeholder="e.g. Net 15 Days, Immediate, 50% Advance"
            style={fieldInputStyle}
          />
        </div>

        <div>
          <label style={fieldLabelStyle}>
            <MapPin size={14} color="#2563eb" />
            Billing Address
          </label>
          <textarea
            value={form.billingAddress}
            onChange={(e) => form.setBillingAddress(e.target.value)}
            placeholder="Customer billing address..."
            rows={2}
            style={{ ...fieldInputStyle, resize: 'vertical' }}
          />
        </div>

        <div>
          <label style={fieldLabelStyle}>
            <FileText size={14} color="#2563eb" />
            Remarks & Instructions (F3)
          </label>
          <textarea
            value={form.notes}
            onChange={(e) => form.setNotes(e.target.value)}
            placeholder="Enter customer special requests, dispatch notes..."
            rows={3}
            style={{ ...fieldInputStyle, resize: 'vertical' }}
          />
        </div>

        {form.isInvoice && (
          <>
            <div style={{ padding: '8px 10px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={form.autoConfirm}
                  onChange={(e) => form.setAutoConfirm(e.target.checked)}
                  style={{ width: 16, height: 16, cursor: 'pointer' }}
                />
                <span>Deduct Stock &amp; Post Vouchers on Save (Auto-Confirm)</span>
              </label>
              <p style={{ margin: '4px 0 0 24px', fontSize: '0.72rem', color: '#64748b' }}>
                Automatically generates inventory stock-out movements and financial ledger vouchers upon saving.
              </p>
            </div>

            {form.autoConfirm && (
              <FastPayment
                variant="card"
                direction="INFLOW"
                title="Immediate Payment / Settlement"
                partyType="CUSTOMER"
                partyName={form.selectedCustomer?.label}
                allowedModes={['CREDIT', 'CASH', 'BANK', 'UPI', 'CARD', 'CHEQUE', 'SPLIT']}
                allowCredit={true}
                allowPartial={true}
                defaultMode="CREDIT"
                totalDue={form.summary.grand_total}
                branchBankAccounts={form.branchBankAccounts}
                partyBankAccounts={form.customerBankAccounts}
                branchBanksLoading={form.branchBanksLoading}
                partyBanksLoading={form.customerBanksLoading}
                onChange={form.onFastPaymentChange}
              />
            )}
          </>
        )}

        <button
          type="button"
          onClick={onClose}
          style={{
            marginTop: '0.5rem',
            padding: '10px',
            backgroundColor: '#2563eb',
            color: '#ffffff',
            borderRadius: '6px',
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
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: 0, overflow: 'hidden' }}>
      <FastVoucherEntryLayout
        voucherType={form.voucherType}
        documentTitle={form.docTitle}
        hideDocumentTitle={true}
        partyLayout="side-by-side"
        voucherNumber={form.docNumber || form.documentSeries?.nextPreview || ''}
        onVoucherNumberChange={form.documentSeries?.allowManualOverride ? form.setDocNumber : undefined}
        voucherNumberLabel={form.isInvoice ? 'Inv No.' : 'SO No.'}
        voucherNumberPlaceholder={form.documentSeries?.nextPreview || (form.isInvoice ? 'Auto / Invoice No.' : 'Auto / SO No.')}
        seriesList={form.documentSeries?.seriesList}
        selectedSeriesCode={form.documentSeries?.selectedSeriesCode}
        onSeriesChange={(s) => form.documentSeries?.selectSeriesById(s.id)}
        voucherDate={form.voucherDate}
        onVoucherDateChange={form.setVoucherDate}
        dueDate={form.dueDate}
        onDueDateChange={form.setDueDate}
        notes={form.notes}
        onNotesChange={form.setNotes}
        renderSalesPersonSelect={() => (
          <Select
            value={form.salesPersonId}
            onChange={(val) => form.setSalesPersonId(String(val || ''))}
            options={form.salesPersonOptions}
            placeholder="Salesperson"
            searchable
          />
        )}
        autoConfirm={form.isInvoice ? form.autoConfirm : undefined}
        onAutoConfirmChange={form.isInvoice ? form.setAutoConfirm : undefined}
        autoConfirmLabel="Deduct Stock"
        status="DRAFT"
        headerExtraActions={
          form.onSwitchToClassic ? (
            <button
              type="button"
              onClick={form.onSwitchToClassic}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 10px',
                borderRadius: '6px',
                border: '1.5px solid #cbd5e1',
                backgroundColor: '#ffffff',
                fontSize: '0.78rem',
                fontWeight: 700,
                color: '#334155',
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              }}
              title="Switch to traditional multi-section form"
            >
              <LayoutTemplate size={13} color="#2563eb" />
              <span>Classic Form</span>
            </button>
          ) : undefined
        }
        partyConfig={form.partyConfig}
        catalogConfig={form.catalogConfig}
        batchMode={form.isInvoice ? 'select' : 'none'}
        serialMode={form.isInvoice ? 'select' : 'none'}
        pricingConfig={{ mode: 'auto_from_catalog', allowRateOverride: true }}
        selectedParty={form.selectedCustomer}
        onPartySelect={form.setSelectedCustomer}
        renderPartySelect={({ selectedParty, onPartySelect }) => (
          <OrganisationSelect
            value={selectedParty?.value ? String(selectedParty.value) : ''}
            baseFilter={CUSTOMER_BASE_FILTER}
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
                  label: org.name || org.display_name || `Customer #${org.id}`,
                  gstin: org.gstin || org.tax_number,
                  phone: org.phone || org.primary_contact_phone,
                  state: org.state || org.billing_address?.state,
                  state_code: org.state_code,
                  meta: org,
                });
              }
            }}
            placeholder="Search customer by name, GSTIN [F2]..."
            variant="filter"
            style={{ minHeight: '38px', fontSize: '0.85rem', width: '100%' }}
          />
        )}
        items={form.items}
        onAddItem={form.handleAddItem}
        onAddItems={form.handleAddItems}
        onUpdateItem={form.handleUpdateItem}
        onRemoveItem={form.handleRemoveItem}
        renderVariantMatrix={({ isOpen, product, onClose, onAddVariants }) => (
          <ProductVariantMatrixModal
            key={product?.id || product?.ProductID || 'matrix'}
            isOpen={isOpen}
            product={product}
            onClose={onClose}
            onAddVariants={onAddVariants}
          />
        )}
        summary={form.summary}
        documentDiscountAmount={form.documentDiscountAmount}
        documentDiscountPercent={form.documentDiscountPercent}
        onDocumentDiscountChange={(amt, pct) => {
          form.setDocumentDiscountAmount(amt);
          form.setDocumentDiscountPercent(pct);
        }}
        shippingCharges={form.shippingCharges}
        onShippingChargesChange={form.setShippingCharges}
        otherCharges={form.otherCharges}
        onOtherChargesChange={form.setOtherCharges}
        isRoundOffEnabled={form.isRoundOffEnabled}
        onRoundOffToggle={form.setIsRoundOffEnabled}
        onSave={form.handleSave}
        onCancel={form.onCancel}
        isSaving={form.isSaving}
        saveButtonLabel={
          form.isInvoice
            ? form.autoConfirm
              ? 'Create & Deduct Stock (F10)'
              : 'Create Invoice (No Stock Out) (F10)'
            : `Create ${form.docTitle} (F10)`
        }
        enableBillParking={true}
        onClearForm={form.handleClearForm}
        draftKey={`${form.voucherType.toLowerCase()}-fast-draft`}
        moreDetails={{
          docNumber: form.docNumber,
          dueDate: form.dueDate,
          paymentTerms: form.paymentTerms,
          billingAddress: form.billingAddress,
          shippingAddress: form.shippingAddress,
          notes: form.notes,
          autoConfirm: form.autoConfirm,
        }}
        onRestoreDraft={(draft) => {
          if (draft.selectedParty) form.setSelectedCustomer(draft.selectedParty);
          if (draft.voucherDate) form.setVoucherDate(draft.voucherDate);
          if (Array.isArray(draft.items)) form.setItems(draft.items);
          if (draft.moreDetails) {
            if (draft.moreDetails.docNumber) form.setDocNumber(draft.moreDetails.docNumber);
            if (draft.moreDetails.dueDate) form.setDueDate(draft.moreDetails.dueDate);
            if (draft.moreDetails.paymentTerms) form.setPaymentTerms(draft.moreDetails.paymentTerms);
            if (draft.moreDetails.billingAddress) form.setBillingAddress(draft.moreDetails.billingAddress);
            if (draft.moreDetails.shippingAddress) form.setShippingAddress(draft.moreDetails.shippingAddress);
            if (draft.moreDetails.notes) form.setNotes(draft.moreDetails.notes);
            if (typeof draft.moreDetails.autoConfirm === 'boolean') form.setAutoConfirm(draft.moreDetails.autoConfirm);
          }
          if (draft.documentDiscountAmount) form.setDocumentDiscountAmount(draft.documentDiscountAmount);
          if (draft.documentDiscountPercent) form.setDocumentDiscountPercent(draft.documentDiscountPercent);
          if (draft.shippingCharges) form.setShippingCharges(draft.shippingCharges);
          if (draft.otherCharges) form.setOtherCharges(draft.otherCharges);
          if (draft.isRoundOffEnabled !== undefined) form.setIsRoundOffEnabled(draft.isRoundOffEnabled);
        }}
        moreDetailsBadgeCount={form.moreDetailsCount}
        renderMoreDetailsDrawer={renderMoreDetailsDrawer}
      />
    </div>
  );
};
