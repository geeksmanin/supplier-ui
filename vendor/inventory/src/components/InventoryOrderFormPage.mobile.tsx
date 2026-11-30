import React from 'react';
import {
  Button,
  Input,
  Select,
  SelectOption
} from '@geeksman/core-ui';
import { UNIT_PACKING_KEY, VariantPacking } from './GRNListTypes';

interface CatalogueVariant {
  id: number | string;
  name?: string;
  sku_code?: string;
}

interface BatchOption {
  id: number;
  name: string;
}

interface LineItemForm {
  key: string;
  variant_id: string;
  sku_code: string;
  variant_name: string;
  batch_id: string;
  batch_name: string;
  location_id: string;
  location_name: string;
  qc_type: 'pass' | 'fail';
  quantity: number;
  packaging_name?: string;
  pack_count?: number;
}

interface InventoryOrderFormPageMobileProps {
  // Order Reference / Customer Name
  orderReference: string;
  setOrderReference: (val: string) => void;
  openScanner: () => void;
  openItemScanner: () => void;

  // Line Items
  lineItems: LineItemForm[];
  removeLineItem: (idx: number) => void;

  // Add Item Form
  selectedVariantOptions: SelectOption[];
  variantSelectAsync: {
    url: string;
    searchParam: string;
    params: Record<string, string | number>;
    debounceMs: number;
    minSearchLength: number;
    transform: (resBody: unknown) => SelectOption[];
  };
  resolveAndSelectVariant: (variantId: string) => void | Promise<void>;
  formVariantId: string;
  formBatchId: string;
  setFormBatchId: (val: string) => void;
  batchesByVariant: Record<string, BatchOption[]>;
  formLocationId: string;
  setFormLocationId: (val: string) => void;
  locationOptions: SelectOption[];
  formQuantity: number;
  setFormQuantity: (val: number) => void;
  itemPackings: VariantPacking[];
  formPackagingKey: string;
  setFormPackagingKey: (val: string) => void;
  computedFinalQuantity: number;
  quantityLabelSuffix: string;
  handleAddLineItem: () => void;

  // Actions
  saving: boolean;
  handleCancelClick: () => void;
  handleSubmit: (e: React.FormEvent) => void;
  availableStock: number;
  matrixCounts: Record<string, number>;
  updateMatrixCount: (key: string, count: number) => void;
  updateSelectedPacking: (key: string) => void;
  selectedMultiplier: { key: string; name: string; size: number };
  availableMultipliers: { key: string; name: string; size: number }[];
  clearVariantSelection: () => void;
}

export const InventoryOrderFormPageMobile: React.FC<InventoryOrderFormPageMobileProps> = ({
  orderReference,
  setOrderReference,
  openScanner,
  openItemScanner,
  lineItems,
  removeLineItem,
  selectedVariantOptions,
  variantSelectAsync,
  resolveAndSelectVariant,
  formVariantId,
  formBatchId,
  setFormBatchId,
  batchesByVariant,
  formLocationId,
  setFormLocationId,
  locationOptions,
  formQuantity,
  setFormQuantity,
  itemPackings,
  formPackagingKey,
  setFormPackagingKey,
  computedFinalQuantity,
  quantityLabelSuffix,
  handleAddLineItem,
  saving,
  handleCancelClick,
  handleSubmit,
  availableStock,
  matrixCounts,
  updateMatrixCount,
  updateSelectedPacking,
  selectedMultiplier,
  availableMultipliers,
  clearVariantSelection
}) => {
  const cardStyle: React.CSSProperties = {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    padding: '1.25rem',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
    textAlign: 'left'
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.825rem',
    fontWeight: 600,
    color: '#334155',
    marginBottom: '0.25rem',
    textAlign: 'left'
  };

  const infoRowStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.15rem',
    fontSize: '0.8rem',
    color: '#475569'
  };

  return (
    <div style={{
      padding: '1rem',
      paddingBottom: '6rem',
      fontFamily: 'Inter, system-ui, sans-serif',
      backgroundColor: '#f8fafc',
      minHeight: '100%',
      boxSizing: 'border-box'
    }}>
      {/* Mobile Header Title */}
      <div style={{ marginBottom: '1.25rem', textAlign: 'left' }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
          Create Inventory Order
        </h2>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        
        {/* SECTION 1: ORDER REFERENCE */}
        <div style={cardStyle}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem', marginBottom: '1rem', color: '#1e293b' }}>
            Order Details
          </h3>
          <div>
            <label style={labelStyle}>Order Number / Customer Name *</label>
            <div style={{
              display: 'flex',
              alignItems: 'stretch',
              width: '100%',
              borderRadius: '8px',
              border: '1px solid #d1d5db',
              backgroundColor: '#ffffff',
              overflow: 'hidden',
              boxSizing: 'border-box'
            }}>
              <input
                value={orderReference}
                onChange={(e) => setOrderReference(e.target.value)}
                placeholder="e.g. ORD-2024-001 or Customer Name"
                required
                style={{
                  flex: 1,
                  padding: '0.625rem 0.875rem',
                  border: 'none',
                  outline: 'none',
                  fontSize: '0.9rem',
                  color: '#111827',
                  backgroundColor: 'transparent'
                }}
              />
              <button
                type="button"
                onClick={openScanner}
                title="Scan Barcode / QR Code"
                style={{
                  backgroundColor: '#2563eb',
                  border: 'none',
                  color: '#ffffff',
                  cursor: 'pointer',
                  padding: '0 0.875rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  outline: 'none',
                  flexShrink: 0,
                  transition: 'background-color 0.15s ease'
                }}
                onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#1d4ed8')}
                onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#2563eb')}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <line x1="7" y1="7" x2="7" y2="17" />
                  <line x1="10" y1="7" x2="10" y2="17" />
                  <line x1="17" y1="7" x2="17" y2="17" />
                </svg>
                <span>Scan</span>
              </button>
            </div>
            <div style={{ marginTop: '0.35rem', fontSize: '0.72rem', color: '#94a3b8' }}>
              Enter or scan the order reference number / customer name for this inventory order.
            </div>
          </div>
        </div>

        {/* SECTION 2: PRODUCT SELECTION */}
        <div style={cardStyle}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem', marginBottom: '1rem', color: '#1e293b' }}>
            Product / Item Selection
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div>
              <label style={{ ...labelStyle, fontSize: '0.8rem' }}>Variant / SKU *</label>
              <Select
                value={formVariantId}
                onChange={(val) => resolveAndSelectVariant(String(val))}
                async={variantSelectAsync}
                options={selectedVariantOptions}
                onScanClick={openItemScanner}
                placeholder="Type SKU or Name to search..."
                clearable
              />
            </div>

            <div>
              <label style={labelStyle}>Batch (optional)</label>
              <Select
                value={formBatchId}
                onChange={(val) => setFormBatchId(String(val))}
                options={[
                  { value: '', label: 'Any batch' },
                  ...(batchesByVariant[formVariantId] || []).map(b => ({
                    value: String(b.id),
                    label: b.name
                  }))
                ]}
              />
            </div>

            <div>
              <label style={labelStyle}>Location</label>
              <Select
                value={formLocationId}
                onChange={(val) => setFormLocationId(String(val))}
                options={locationOptions}
              />
            </div>

            <div>
              <label style={labelStyle}>Quantity *</label>
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                width: '100%',
                border: '1px solid #e2e8f0',
                borderRadius: 8,
                backgroundColor: '#f8fafc',
                padding: '0.5rem',
                boxSizing: 'border-box'
              }}>
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.4rem',
                  alignItems: 'center'
                }}>
                  {availableMultipliers.map((m) => {
                    const currentVal = matrixCounts[m.key] !== undefined ? matrixCounts[m.key] : (m.key === formPackagingKey ? formQuantity : 0);
                    return (
                      <div key={m.key} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        flex: '1 1 calc(50% - 0.4rem)',
                        minWidth: 100,
                        backgroundColor: currentVal > 0 ? '#eff6ff' : '#ffffff',
                        border: currentVal > 0 ? '1.5px solid #2563eb' : '1px solid #cbd5e1',
                        borderRadius: 7,
                        padding: '0.3rem 0.45rem',
                        height: 36,
                        boxSizing: 'border-box'
                      }}>
                        <span style={{ fontWeight: 800, color: '#1e293b', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                          {m.size.toLocaleString()}×
                        </span>
                        <input
                          type="number"
                          min="0"
                          value={currentVal !== undefined && currentVal !== 0 ? currentVal : (currentVal === 0 ? '0' : '')}
                          onChange={(e) => {
                            const count = Math.max(0, parseInt(e.target.value, 10) || 0);
                            updateMatrixCount(m.key, count);
                          }}
                          placeholder="0"
                          style={{
                            width: '100%',
                            minWidth: 36,
                            padding: '0.15rem 0.25rem',
                            border: '1px solid #cbd5e1',
                            borderRadius: 5,
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            color: '#0f172a',
                            backgroundColor: '#ffffff',
                            outline: 'none',
                            textAlign: 'center'
                          }}
                        />
                        <span style={{ fontSize: '0.7rem', color: '#475569', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 48 }}>
                          {m.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div style={{
                  fontWeight: 800,
                  color: '#2563eb',
                  fontSize: '0.75rem',
                  textAlign: 'right',
                  paddingTop: '0.25rem',
                  borderTop: '1px dashed #e2e8f0'
                }}>
                  Total: {computedFinalQuantity.toLocaleString()} units
                </div>
              </div>
            </div>
          </div>

          {formVariantId && (
            <div style={{ marginTop: '0.85rem', fontSize: '0.8rem', color: availableStock > 0 ? '#16a34a' : '#dc2626', fontWeight: 700 }}>
              Available Stock: {availableStock}
            </div>
          )}

          <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="button"
              variant="primary"
              onClick={handleAddLineItem}
              style={{
                backgroundColor: '#2563eb',
                color: '#ffffff',
                minWidth: 120,
                whiteSpace: 'nowrap'
              }}
            >
              + Add Item
            </Button>
          </div>
        </div>

        {/* SECTION 3: ADDED LINE ITEMS */}
        <div style={{ ...cardStyle, marginBottom: '0.5rem' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem', marginBottom: '1rem', color: '#1e293b' }}>
            Order Line Items ({lineItems.length})
          </h3>

          {lineItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '1.5rem 0', color: '#64748b', fontSize: '0.8rem' }}>
              No items added yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {lineItems.map((item, idx) => (
                <div
                  key={item.key}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '0.65rem 0.85rem',
                    backgroundColor: '#f8fafc'
                  }}
                >
                  <div style={{ textAlign: 'left', minWidth: 0, paddingRight: '0.5rem' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a' }}>
                      {idx + 1}. {item.variant_name || item.sku_code}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.15rem', fontSize: '0.7rem', color: '#475569' }}>
                      <span>Qty: <strong>{item.quantity}</strong>
                        {item.packaging_name && item.pack_count
                          ? ` (${item.pack_count} × ${item.packaging_name})`
                          : ''}
                      </span>
                      {item.batch_name && <span>Batch: <strong>{item.batch_name}</strong></span>}
                      <span>Loc: <strong>{item.location_name}</strong></span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeLineItem(idx)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#dc2626',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      padding: '4px',
                      flexShrink: 0
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* In-flow actions: same pattern as GRN drawer (right-aligned, not fixed) */}
      <div style={{
        display: 'flex',
        justifyContent: 'flex-end',
        gap: '0.75rem',
        marginTop: '1.5rem',
        paddingTop: '1.25rem',
        borderTop: '1px solid #e2e8f0'
      }}>
        <Button variant="secondary" onClick={handleCancelClick}>Cancel</Button>
        <Button
          variant="primary"
          onClick={handleSubmit}
          disabled={saving}
          style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
        >
          {saving ? 'Creating...' : 'Create Order'}
        </Button>
      </div>
    </div>
  );
};
