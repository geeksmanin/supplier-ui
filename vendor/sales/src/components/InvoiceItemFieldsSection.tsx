import React from 'react';
import { Button, Input, Select } from '@geeksman/core-ui';
import type { useInvoiceItemModal } from '../hooks/useInvoiceItemModal';

export interface InvoiceItemFieldsSectionProps {
  modal: ReturnType<typeof useInvoiceItemModal>;
}

export const InvoiceItemFieldsSection: React.FC<InvoiceItemFieldsSectionProps> = ({ modal }) => {
  return (
    <form onSubmit={modal.handleSubmit} className="inv-item-modal-form">
      {Boolean(modal.selectedVariantId || modal.productName) && (
        <div className="inv-item-modal-summary-banner">
          <div>
            <div style={{ fontSize: '0.88rem', fontWeight: 700 }}>{modal.productName}</div>
            <div style={{ fontSize: '0.72rem', display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginTop: '3px' }}>
              {modal.sku && <span>SKU: <strong>{modal.sku}</strong></span>}
              {modal.hsn && <span>HSN: <strong>{modal.hsn}</strong></span>}
              <span>Unit Price: <strong>₹{Number(modal.unitPrice).toFixed(2)}</strong></span>
              <span>GST: <strong>{modal.taxPercent}%</strong></span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => modal.setShowAdvancedFields((prev) => !prev)}
            className="inv-item-serial-chip"
          >
            {modal.showAdvancedFields ? 'Hide Details' : 'Edit Rate / HSN'}
          </button>
        </div>
      )}

      {(modal.showAdvancedFields || (!modal.selectedVariantId && !modal.productName)) && (
        <>
          <div>
            <label className="inv-item-modal-label">Product / Variant *</label>
            <Select
              style={{ height: '38px', fontSize: '0.82rem' }}
              dropdownStyle={{ zIndex: 100001, minWidth: '340px' }}
              options={modal.lineVariantOptions}
              value={modal.selectedVariantId}
              onChange={(val, opt: any) => modal.handleSelectVariant(String(val), opt?.meta)}
              placeholder="Search by product name, SKU, or attribute..."
              async={{
                url: '/catalogue/variants',
                searchParam: 'search',
                params: { limit: 50 },
                debounceMs: 250,
                minSearchLength: 0,
                transform: (res: any) => {
                  const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
                  return list.map((v: any) => ({
                    value: String(v.id),
                    label: `${v.product?.name || v.product_name || v.name} (${v.sku_code || v.sku || ''})`,
                    meta: v,
                  }));
                },
              }}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label className="inv-item-modal-label">HSN / SAC {modal.loadingHsn ? '(Resolving...)' : ''}</label>
              <Select
                value={modal.hsn}
                style={{ height: '38px', fontSize: '0.82rem' }}
                dropdownStyle={{ zIndex: 100001, minWidth: '300px' }}
                placeholder="Search HSN code..."
                options={[{ value: '', label: 'None' }, ...(modal.hsn ? [{ value: modal.hsn, label: modal.hsn }] : [])]}
                onChange={(val, opt: any) => modal.handleSelectHsn(String(val || ''), opt?.meta)}
                async={{
                  url: '/catalogue/hsn-reference/search',
                  searchParam: 'q',
                  params: { limit: 25 },
                  debounceMs: 250,
                  minSearchLength: 0,
                  transform: (res: any) => {
                    const records = res?.data?.data?.records || res?.data?.records || res?.data?.data || [];
                    return [{ value: '', label: 'None' }, ...records.map((h: any) => ({ value: String(h.hsn), label: `${h.hsn} (${h.igst}% GST)`, meta: h }))];
                  },
                }}
              />
            </div>
            <div>
              <label className="inv-item-modal-label">GST Tax Rate (%)</label>
              <Input type="number" min="0" step="0.01" value={modal.taxPercent} onChange={(e) => modal.setTaxPercent(Math.max(0, Number(e.target.value) || 0))} />
            </div>
          </div>
        </>
      )}

      <div className="inv-item-modal-section">
        <div style={{ display: 'grid', gridTemplateColumns: modal.showAdvancedFields ? '1fr 1fr' : '1fr', gap: '0.75rem', alignItems: 'center' }}>
          <div>
            <label className="inv-item-modal-label">Quantity *</label>
            <input
              ref={modal.qtyInputRef}
              type="number"
              min="1"
              step="1"
              value={modal.quantity}
              onChange={(e) => modal.setQuantity(Math.max(1, Number(e.target.value) || 1))}
              className="inv-item-qty-input"
            />
          </div>
          {modal.showAdvancedFields && (
            <div>
              <label className="inv-item-modal-label">Unit Price (₹) *</label>
              <Input type="number" min="0" step="0.01" value={modal.unitPrice} onChange={(e) => modal.setUnitPrice(Math.max(0, Number(e.target.value) || 0))} />
            </div>
          )}
        </div>
      </div>

      {(modal.isBatchTracked || modal.batchCode) && (
        <div className="inv-item-modal-section">
          <label className="inv-item-modal-label">Batch / Lot (FEFO Stock Ledger)</label>
          <Select
            value={modal.batchCode}
            options={modal.batchOptions.length > 0 ? modal.batchOptions : modal.batchCode ? [{ value: modal.batchCode, label: modal.batchCode }] : []}
            placeholder="Select active batch from stock..."
            onChange={(val, opt: any) => {
              modal.setBatchCode(String(val || ''));
              if (opt?.meta?.location_id) modal.setLocationId(String(opt.meta.location_id));
            }}
          />
        </div>
      )}

      {(modal.isSerialTracked || modal.serialNumbers.length > 0) && (
        <div className="inv-item-modal-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label className="inv-item-modal-label" style={{ marginBottom: 0 }}>Serial Numbers</label>
            <span style={{ fontSize: '0.72rem', fontWeight: 700 }}>
              {modal.serialNumbers.length} / {Math.round(modal.quantity)} selected
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Input
              value={modal.serialScanInput}
              onChange={(e) => modal.setSerialScanInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  e.stopPropagation();
                  modal.handleAddScannedSerial();
                }
              }}
              placeholder="Scan or enter serial barcode..."
            />
            <Button type="button" variant="secondary" onClick={modal.handleAddScannedSerial}>Add</Button>
          </div>
          {modal.availableSerials.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', maxHeight: '110px', overflowY: 'auto' }}>
              {modal.availableSerials.map((sn) => {
                const selected = modal.serialNumbers.includes(sn);
                return (
                  <button key={sn} type="button" onClick={() => modal.handleToggleAvailableSerial(sn)} className={`inv-item-serial-chip${selected ? ' active' : ''}`}>
                    {selected ? `✓ ${sn}` : sn}
                  </button>
                );
              })}
            </div>
          )}
          {modal.serialNumbers.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {modal.serialNumbers.map((sn) => (
                <span key={sn} className="inv-item-serial-tag">
                  {sn}{' '}
                  <button type="button" onClick={() => modal.setSerialNumbers((prev) => prev.filter((x) => x !== sn))} style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}>&times;</button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="inv-item-modal-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
          <span>Base Value ({modal.quantity} × ₹{Number(modal.unitPrice).toFixed(2)}):</span>
          <strong>₹{modal.baseAmount.toFixed(2)}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
          <span>Tax Amount ({modal.taxPercent}% GST):</span>
          <strong>+ ₹{modal.taxAmount.toFixed(2)}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', fontWeight: 700, paddingTop: '0.4rem' }}>
          <span>Calculated Line Total:</span>
          <span>₹{modal.lineTotal.toFixed(2)}</span>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
        <Button variant="secondary" type="button" onClick={modal.onClose}>Cancel</Button>
        <Button variant="primary" type="submit">{modal.selectedVariantId || modal.productName ? 'Confirm & Save' : '+ Add Item'}</Button>
      </div>
    </form>
  );
};
