import React from 'react';
import { Button, Input, Select } from '@geeksman/core-ui';
import { X, ArrowRightLeft, PackagePlus, SlidersHorizontal } from 'lucide-react';
import type { QuickStockVoucherModalViewProps, VoucherActionType } from '../hooks/useQuickStockVoucherModal';

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.82rem',
  fontWeight: '600',
  color: '#334155',
  marginBottom: '6px',
};

const gridTwoCol: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '12px',
};

const getTabStyle = (active: boolean): React.CSSProperties => ({
  flex: 1,
  padding: '8px 12px',
  borderRadius: '8px',
  border: active ? '1px solid #2563eb' : '1px solid #e2e8f0',
  backgroundColor: active ? '#eff6ff' : '#ffffff',
  color: active ? '#1d4ed8' : '#475569',
  fontWeight: active ? '600' : '500',
  fontSize: '0.85rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px',
  cursor: 'pointer',
  transition: 'all 0.15s ease',
});

export const QuickStockVoucherModalDesktop: React.FC<QuickStockVoucherModalViewProps> = ({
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
  if (!isOpen) return null;

  const tabs: Array<{ key: VoucherActionType; label: string; icon: React.ReactNode }> = [
    { key: 'TRANSFER', label: 'Internal Transfer', icon: <ArrowRightLeft size={16} /> },
    { key: 'INWARD_RECEIPT', label: 'Inward Receipt', icon: <PackagePlus size={16} /> },
    { key: 'ADJUSTMENT', label: 'Stock Adjustment', icon: <SlidersHorizontal size={16} /> },
  ];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: '1rem',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '680px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          overflow: 'hidden',
          border: '1px solid #e2e8f0',
        }}
      >
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid #f1f5f9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <PackagePlus size={20} color="#2563eb" />
              Post Double-Entry Stock Voucher
            </h2>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.82rem', color: '#64748b' }}>
              Record real-time physical inventory movement and subledger journals
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: 'none',
              background: '#f1f5f9',
              borderRadius: '8px',
              padding: '6px',
              cursor: 'pointer',
              color: '#64748b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '0.75rem 1.5rem', borderBottom: '1px solid #f1f5f9', display: 'flex', gap: '8px', backgroundColor: '#fafafa' }}>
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

        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflowY: 'auto' }}>
          <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={labelStyle}>
                Item / Variant <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <Select options={variantsList} value={variantId} onChange={(val) => onVariantIdChange(String(val))} placeholder="Select item variant..." />
            </div>

            {actionType === 'TRANSFER' && (
              <div style={gridTwoCol}>
                <div>
                  <label style={labelStyle}>From Location *</label>
                  <Select options={locationsList} value={fromLocationId} onChange={(val) => onFromLocationIdChange(String(val))} placeholder="Source location..." />
                </div>
                <div>
                  <label style={labelStyle}>To Location *</label>
                  <Select options={locationsList} value={toLocationId} onChange={(val) => onToLocationIdChange(String(val))} placeholder="Target location..." />
                </div>
              </div>
            )}

            {actionType === 'INWARD_RECEIPT' && (
              <div style={gridTwoCol}>
                <div>
                  <label style={labelStyle}>Supplier / Vendor</label>
                  <Select options={suppliersList} value={supplierId} onChange={(val) => onSupplierIdChange(String(val))} placeholder="Select supplier..." />
                </div>
                <div>
                  <label style={labelStyle}>Receiving Location *</label>
                  <Select options={locationsList} value={toLocationId} onChange={(val) => onToLocationIdChange(String(val))} placeholder="Target warehouse location..." />
                </div>
              </div>
            )}

            {actionType === 'ADJUSTMENT' && (
              <div style={gridTwoCol}>
                <div>
                  <label style={labelStyle}>Warehouse Location *</label>
                  <Select options={locationsList} value={fromLocationId} onChange={(val) => onFromLocationIdChange(String(val))} placeholder="Location to adjust..." />
                </div>
                <div>
                  <label style={labelStyle}>Adjustment Direction *</label>
                  <div style={{ display: 'flex', gap: '8px', height: '40px' }}>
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
                        cursor: 'pointer',
                      }}
                    >
                      + Gain (Surplus)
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
                        cursor: 'pointer',
                      }}
                    >
                      - Loss (Shortage)
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Batch Code</label>
                <Input value={batchCode} onChange={(e) => onBatchCodeChange(e.target.value)} placeholder="e.g. BATCH-2026-X" />
              </div>
              <div>
                <label style={labelStyle}>Quantity (Units) *</label>
                <Input type="number" min="1" step="1" value={String(quantity)} onChange={(e) => onQuantityChange(Number(e.target.value) || 1)} />
              </div>
            </div>

            {actionType === 'INWARD_RECEIPT' && (
              <div style={gridTwoCol}>
                <div>
                  <label style={labelStyle}>Unit Cost Price (₹)</label>
                  <Input type="number" min="0" step="0.01" value={String(costPrice)} onChange={(e) => onCostPriceChange(Number(e.target.value) || 0)} />
                </div>
                <div>
                  <label style={labelStyle}>PO / Invoice Ref</label>
                  <Input value={poNumber} onChange={(e) => onPoNumberChange(e.target.value)} placeholder="e.g. PO-2026-089" />
                </div>
              </div>
            )}

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '600', color: '#334155' }}>Serial Numbers (Optional)</label>
                <span style={{ fontSize: '0.78rem', color: serialCount === quantity ? '#16a34a' : '#64748b' }}>
                  {serialCount} of {quantity} entered
                </span>
              </div>
              <textarea
                rows={3}
                value={serialsText}
                onChange={(e) => onSerialsTextChange(e.target.value)}
                placeholder="Enter serial numbers separated by comma or new line..."
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.85rem',
                  fontFamily: 'monospace',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div>
              <label style={labelStyle}>Narration / Journal Note</label>
              <Input value={narration} onChange={(e) => onNarrationChange(e.target.value)} placeholder="Optional audit explanation..." />
            </div>
          </div>

          <div
            style={{
              padding: '1rem 1.5rem',
              borderTop: '1px solid #f1f5f9',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '10px',
              backgroundColor: '#f8fafc',
            }}
          >
            <Button variant="secondary" onClick={onClose} disabled={submitting}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? 'Posting Voucher...' : 'Confirm & Post Voucher'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
