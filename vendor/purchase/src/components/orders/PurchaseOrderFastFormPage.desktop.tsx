import React from 'react';
import { FastVoucherEntryLayout, Select } from '@geeksman/core-ui';
import { OrganisationSelect } from '@geeksman/contacts';
import { ProductVariantMatrixModal } from '@geeksman/catalogue';
import type { usePurchaseOrderFastForm } from '../../hooks/usePurchaseOrderFastForm';
import { EntityAttachmentsField } from '../EntityAttachmentsField';
import { PO_MEDIA_FOLDER } from '../../utils/entityAttachments';
import { LayoutTemplate } from 'lucide-react';

export interface PurchaseOrderFastFormPageDesktopProps {
  form: ReturnType<typeof usePurchaseOrderFastForm>;
  onSwitchToClassic?: () => void;
}

export const PurchaseOrderFastFormPageDesktop: React.FC<PurchaseOrderFastFormPageDesktopProps> = ({
  form,
  onSwitchToClassic,
}) => {
  const renderMoreDetailsDrawer = (_isOpen: boolean, onClose: () => void) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary, #334155)', marginBottom: '4px' }}>
          PO Reference Number (Optional)
        </label>
        <input
          type="text"
          placeholder="Auto-generated if left empty"
          value={form.poNumber}
          onChange={(e) => form.setPoNumber(e.target.value)}
          style={{
            width: '100%',
            padding: '8px 10px',
            borderRadius: '8px',
            border: '1px solid var(--border-color, #cbd5e1)',
            fontSize: '0.85rem',
            outline: 'none',
          }}
        />
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary, #334155)', marginBottom: '4px' }}>
          Expected Delivery Date
        </label>
        <input
          type="date"
          value={form.expectedReceiptDate}
          onChange={(e) => form.setExpectedReceiptDate(e.target.value)}
          style={{
            width: '100%',
            padding: '8px 10px',
            borderRadius: '8px',
            border: '1px solid var(--border-color, #cbd5e1)',
            fontSize: '0.85rem',
            outline: 'none',
          }}
        />
      </div>

      {form.warehouses.length > 0 && (
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary, #334155)', marginBottom: '4px' }}>
            Delivery Warehouse
          </label>
          <Select
            value={form.warehouseId}
            onChange={(val) => form.setWarehouseId(String(val))}
            options={form.warehouses.map((w) => ({
              value: w.id,
              label: w.name,
            }))}
            placeholder="Select delivery warehouse..."
          />
        </div>
      )}

      <div>
        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary, #334155)', marginBottom: '4px' }}>
          Notes & Special Terms
        </label>
        <textarea
          rows={3}
          placeholder="Add payment terms, freight instructions, delivery remarks..."
          value={form.notes}
          onChange={(e) => form.setNotes(e.target.value)}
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

      <div>
        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
          PO Attachments & Vendor Quotations
        </label>
        <EntityAttachmentsField
          folder={PO_MEDIA_FOLDER}
          label="Upload Quotation PDF or Supplier Specs"
          value={form.attachmentUrls}
          onChange={(urls) => { void form.handleAttachmentChange(urls); }}
          syncing={form.syncingAttachments}
          showNudge={false}
        />
      </div>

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

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: 0, overflow: 'hidden' }}>
      <FastVoucherEntryLayout
        voucherType="PURCHASE_ORDER"
        documentTitle="Purchase Order"
        voucherNumber={form.poNumber || form.documentSeries?.nextPreview || 'PO-NEW'}
        seriesList={form.documentSeries?.seriesList}
        selectedSeriesCode={form.documentSeries?.selectedSeriesCode}
        onSeriesChange={(s) => form.documentSeries?.selectSeriesById(s.id)}
        voucherDate={form.orderDate}
        onVoucherDateChange={form.setOrderDate}
        status="DRAFT"
        headerExtraActions={
          onSwitchToClassic ? (
            <button
              type="button"
              onClick={onSwitchToClassic}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 10px',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#ffffff',
                color: '#475569',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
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
        batchMode="create"
        pricingConfig={{
          mode: 'last_purchase_price',
          allowRateOverride: true,
        }}
        selectedParty={form.selectedSupplier}
        onPartySelect={form.setSelectedSupplier}
        renderPartySelect={({ selectedParty, onPartySelect }) => (
          <OrganisationSelect
            value={selectedParty?.value ? String(selectedParty.value) : ''}
            baseFilter={{ organisationType: 'supplier', status: 'ACTIVE' }}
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
            style={{ minHeight: '34px', fontSize: '0.82rem', width: '320px' }}
          />
        )}
        items={form.items}
        onAddItem={form.handleAddItem}
        onAddItems={(newItems) => {
          form.setItems((prev) => [...prev, ...newItems]);
        }}
        onUpdateItem={form.handleUpdateItem}
        onRemoveItem={form.handleRemoveItem}
        summary={form.computedSummary}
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
        saveButtonLabel="Create Purchase Order (F10)"
        enableBillParking={true}
        onClearForm={form.handleClearForm}
        draftKey="po-new-fast-draft"
        moreDetails={{
          poNumber: form.poNumber,
          expectedReceiptDate: form.expectedReceiptDate,
          warehouseId: form.warehouseId,
          notes: form.notes,
          attachmentUrls: form.attachmentUrls,
        }}
        onRestoreDraft={(draft) => {
          if (draft.selectedParty) form.setSelectedSupplier(draft.selectedParty);
          if (draft.voucherDate) form.setOrderDate(draft.voucherDate);
          if (Array.isArray(draft.items)) form.setItems(draft.items);
          if (draft.moreDetails) {
            if (draft.moreDetails.poNumber) form.setPoNumber(draft.moreDetails.poNumber);
            if (draft.moreDetails.expectedReceiptDate) form.setExpectedReceiptDate(draft.moreDetails.expectedReceiptDate);
            if (draft.moreDetails.warehouseId) form.setWarehouseId(draft.moreDetails.warehouseId);
            if (draft.moreDetails.notes) form.setNotes(draft.moreDetails.notes);
            if (Array.isArray(draft.moreDetails.attachmentUrls)) form.setAttachmentUrls(draft.moreDetails.attachmentUrls);
          }
          if (draft.documentDiscountAmount) form.setDocumentDiscountAmount(draft.documentDiscountAmount);
          if (draft.documentDiscountPercent) form.setDocumentDiscountPercent(draft.documentDiscountPercent);
          if (draft.shippingCharges) form.setShippingCharges(draft.shippingCharges);
          if (draft.otherCharges) form.setOtherCharges(draft.otherCharges);
          if (draft.isRoundOffEnabled !== undefined) form.setIsRoundOffEnabled(draft.isRoundOffEnabled);
        }}
        moreDetailsBadgeCount={form.moreDetailsCount}
        renderMoreDetailsDrawer={renderMoreDetailsDrawer}
        renderVariantMatrix={({ isOpen, product, onClose, onAddVariants }) => (
          <ProductVariantMatrixModal
            key={product?.id || product?.ProductID || 'matrix'}
            isOpen={isOpen}
            product={product}
            onClose={onClose}
            onAddVariants={onAddVariants}
          />
        )}
      />
    </div>
  );
};
