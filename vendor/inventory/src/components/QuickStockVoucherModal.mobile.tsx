import React from 'react';
import { Button, Input, MobileBottomBanner, Select } from '@geeksman/core-ui';
import { ArrowRightLeft, PackagePlus, SlidersHorizontal } from 'lucide-react';
import type { QuickStockVoucherModalViewProps, VoucherActionType } from '../hooks/useQuickStockVoucherModal';

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.82rem',
  fontWeight: '600',
  color: '#334155',
  marginBottom: '6px',
};

const getTabStyle = (active: boolean): React.CSSProperties => ({
  flex: 1,
  padding: '8px 6px',
  borderRadius: '8px',
  border: active ? '1px solid #2563eb' : '1px solid #e2e8f0',
  backgroundColor: active ? '#eff6ff' : '#ffffff',
  color: active ? '#1d4ed8' : '#475569',
  fontWeight: active ? '600' : '500',
  fontSize: '0.78rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '4px',
  cursor: 'pointer',
});

export const QuickStockVoucherModalMobile: React.FC<QuickStockVoucherModalViewProps> = ({
  isOpen,
  onClose,
  locationsList,
  suppliersList,
  variantsList,
  actionType,
  submitting,
  variantId,
  fromLocationId,
  toLocationId,
  supplierId,
  batchCode,
  quantity,
  costPrice,
  poNumber,
  serialsText,
  narration,
  adjustmentDirection,
  serialCount,
  onActionTypeChange,
  onVariantIdChange,
  onFromLocationIdChange,
  onToLocationIdChange,
  onSupplierIdChange,
  onBatchCodeChange,
  onQuantityChange,
  onCostPriceChange,
  onPoNumberChange,
  onSerialsTextChange,
  onNarrationChange,
  onAdjustmentDirectionChange,
  onSubmit,
}) => {
  const tabs: Array<{ key: VoucherActionType; label: string; icon: React.ReactNode }> = [
    { key: 'TRANSFER', label: 'Transfer', icon: <ArrowRightLeft size={14} /> },
    { key: 'INWARD_RECEIPT', label: 'Receipt', icon: <PackagePlus size={14} /> },
    { key: 'ADJUSTMENT', label: 'Adjust', icon: <SlidersHorizontal size={14} /> },
  ];

  return (
    <MobileBottomBanner
      isOpen={isOpen}
      onClose={onClose}
      title="Post Stock Voucher"
      maxHeight="90vh"
    >
      <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => onActionTypeChange(tab.key)}
            style={getTabStyle(actionType === tab.key)}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingBottom: '16px' }}>
        <div>
          <label style={labelStyle}>Item / Variant *</label>
          <Select options={variantsList} value={variantId} onChange={(val) => onVariantIdChange(String(val))} placeholder="Select item variant..." />
        </div>

        {actionType === 'TRANSFER' && (
          <>
            <div>
              <label style={labelStyle}>From Location *</label>
              <Select options={locationsList} value={fromLocationId} onChange={(val) => onFromLocationIdChange(String(val))} placeholder="Source location..." />
            </div>
            <div>
              <label style={labelStyle}>To Location *</label>
              <Select options={locationsList} value={toLocationId} onChange={(val) => onToLocationIdChange(String(val))} placeholder="Target location..." />
            </div>
          </>
        )}

        {actionType === 'INWARD_RECEIPT' && (
          <>
            <div>
              <label style={labelStyle}>Supplier / Vendor</label>
              <Select options={suppliersList} value={supplierId} onChange={(val) => onSupplierIdChange(String(val))} placeholder="Select supplier..." />
            </div>
            <div>
              <label style={labelStyle}>Receiving Location *</label>
              <Select options={locationsList} value={toLocationId} onChange={(val) => onToLocationIdChange(String(val))} placeholder="Target warehouse location..." />
            </div>
          </>
        )}

        {actionType === 'ADJUSTMENT' && (
          <>
            <div>
              <label style={labelStyle}>Warehouse Location *</label>
              <Select options={locationsList} value={fromLocationId} onChange={(val) => onFromLocationIdChange(String(val))} placeholder="Location to adjust..." />
            </div>
            <div>
              <label style={labelStyle}>Adjustment Direction *</label>
              <div style={{ display: 'flex', gap: '8px', height: '38px' }}>
                <button
                  type="button"
                  onClick={() => onAdjustmentDirectionChange('GAIN')}
                  style={{
                    flex: 1,
                    borderRadius: '8px',
                    border: adjustmentDirection === 'GAIN' ? '1px solid #16a34a' : '1px solid #e2e8f0',
                    backgroundColor: adjustmentDirection === 'GAIN' ? '#f0fdf4' : '#ffffff',
                    color: adjustmentDirection === 'GAIN' ? '#15803d' : '#64748b',
                    fontWeight: '600',
                    fontSize: '0.82rem',
                  }}
                >
                  + Gain
                </button>
                <button
                  type="button"
                  onClick={() => onAdjustmentDirectionChange('LOSS')}
                  style={{
                    flex: 1,
                    borderRadius: '8px',
                    border: adjustmentDirection === 'LOSS' ? '1px solid #ef4444' : '1px solid #e2e8f0',
                    backgroundColor: adjustmentDirection === 'LOSS' ? '#fef2f2' : '#ffffff',
                    color: adjustmentDirection === 'LOSS' ? '#b91c1c' : '#64748b',
                    fontWeight: '600',
                    fontSize: '0.82rem',
                  }}
                >
                  - Loss
                </button>
              </div>
            </div>
          </>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label style={labelStyle}>Batch Code</label>
            <Input value={batchCode} onChange={(e) => onBatchCodeChange(e.target.value)} placeholder="BATCH-2026-X" />
          </div>
          <div>
            <label style={labelStyle}>Quantity *</label>
            <Input type="number" min="1" step="1" value={String(quantity)} onChange={(e) => onQuantityChange(Number(e.target.value) || 1)} />
          </div>
        </div>

        {actionType === 'INWARD_RECEIPT' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={labelStyle}>Unit Cost (₹)</label>
              <Input type="number" min="0" step="0.01" value={String(costPrice)} onChange={(e) => onCostPriceChange(Number(e.target.value) || 0)} />
            </div>
            <div>
              <label style={labelStyle}>PO Ref</label>
              <Input value={poNumber} onChange={(e) => onPoNumberChange(e.target.value)} placeholder="PO-2026-089" />
            </div>
          </div>
        )}

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: '600', color: '#334155' }}>Serial Numbers</label>
            <span style={{ fontSize: '0.75rem', color: serialCount === quantity ? '#16a34a' : '#64748b' }}>
              {serialCount} / {quantity}
            </span>
          </div>
          <textarea
            rows={2}
            value={serialsText}
            onChange={(e) => onSerialsTextChange(e.target.value)}
            placeholder="Comma or newline separated..."
            style={{
              width: '100%',
              padding: '8px 10px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              fontSize: '0.82rem',
              fontFamily: 'monospace',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div>
          <label style={labelStyle}>Narration</label>
          <Input value={narration} onChange={(e) => onNarrationChange(e.target.value)} placeholder="Optional audit note..." />
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
          <Button variant="secondary" onClick={onClose} disabled={submitting} style={{ flex: 1 }}>Cancel</Button>
          <Button variant="primary" type="submit" disabled={submitting} style={{ flex: 1 }}>
            {submitting ? 'Posting...' : 'Post Voucher'}
          </Button>
        </div>
      </form>
    </MobileBottomBanner>
  );
};
