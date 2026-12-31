import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import type { InventoryOrderFormViewProps } from './InventoryOrderFormPage.types';
import { InventoryOrderLineItems } from './InventoryOrderLineItems';

const QC_TYPE_PASS = 'pass' as const;

export const InventoryOrderFormPageDesktop: React.FC<InventoryOrderFormViewProps> = ({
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
    padding: '1.5rem',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
    textAlign: 'left'
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.875rem',
    fontWeight: 600,
    color: '#334155',
    marginBottom: '0.375rem',
    textAlign: 'left'
  };

  const addItemLabelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#475569',
    marginBottom: '0.25rem'
  };

  const thStyle: React.CSSProperties = {
    textAlign: 'left',
    padding: '0.65rem 0.75rem',
    fontSize: '0.7rem',
    fontWeight: 700,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    borderBottom: '1px solid #e2e8f0',
    whiteSpace: 'nowrap',
    backgroundColor: '#f8fafc'
  };

  const tdStyle: React.CSSProperties = {
    padding: '0.75rem',
    fontSize: '0.8rem',
    color: '#334155',
    borderBottom: '1px solid #f1f5f9',
    verticalAlign: 'middle'
  };

  const handleAddItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleAddLineItem();
  };

  const renderAddItemForm = () => (
    <form
      onSubmit={handleAddItemSubmit}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        padding: '1.25rem',
        border: '1px solid #e2e8f0',
        borderRadius: 12,
        backgroundColor: '#fff'
      }}
    >
      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1e293b' }}>Add Item</div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 2.2fr) minmax(0, 1.1fr) minmax(0, 1.1fr) minmax(0, 2.6fr)',
        gap: '0.75rem',
        alignItems: 'end',
        width: '100%'
      }}>
        <div style={{ minWidth: 0 }}>
          <label style={addItemLabelStyle}>Variant / SKU *</label>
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

        <div style={{ minWidth: 0 }}>
          <label style={addItemLabelStyle}>Batch (optional)</label>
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

        <div style={{ minWidth: 0 }}>
          <label style={addItemLabelStyle}>Location</label>
          <Select
            value={formLocationId}
            onChange={(val) => setFormLocationId(String(val))}
            options={locationOptions}
          />
        </div>

        <div style={{ minWidth: 0 }}>
          <label style={addItemLabelStyle}>Quantity *</label>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            minHeight: 42,
            width: '100%',
            border: '1px solid #e2e8f0',
            borderRadius: 8,
            backgroundColor: '#f8fafc',
            padding: '0 0.5rem',
            boxSizing: 'border-box'
          }}>
            <div style={{
              display: 'flex',
              flexWrap: 'nowrap',
              gap: '0.4rem',
              alignItems: 'center',
              overflowX: 'auto',
              flex: 1,
              minWidth: 0,
              padding: '4px 0'
            }}>
              {availableMultipliers.map((m) => {
                const currentVal = matrixCounts[m.key] !== undefined ? matrixCounts[m.key] : (m.key === formPackagingKey ? formQuantity : 0);
                return (
                  <div key={m.key} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    flex: '1 1 0',
                    minWidth: 108,
                    backgroundColor: currentVal > 0 ? '#eff6ff' : '#ffffff',
                    border: currentVal > 0 ? '1.5px solid #2563eb' : '1px solid #cbd5e1',
                    borderRadius: 7,
                    padding: '0.3rem 0.45rem',
                    height: 34,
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
                        maxWidth: 56,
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
            <span style={{
              fontWeight: 800,
              color: '#2563eb',
              fontSize: '0.75rem',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              paddingLeft: '0.25rem',
              borderLeft: '1px solid #e2e8f0'
            }}>
              Total: {computedFinalQuantity.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem', alignItems: 'center', width: '100%' }}>
        <div style={{ flex: 1, minWidth: 0, fontSize: '0.8rem' }}>
          {formVariantId && (
            <span style={{ color: availableStock > 0 ? '#16a34a' : '#dc2626', fontWeight: 700 }}>
              Available Stock: {availableStock.toLocaleString()} units
            </span>
          )}
        </div>
        <div style={{ flexShrink: 0 }}>
          <Button
            variant="primary"
            type="submit"
            style={{ height: '42px', minHeight: '42px', boxSizing: 'border-box', display: 'flex', alignItems: 'center' }}
          >
            + Add Item
          </Button>
        </div>
      </div>
    </form>
  );

  return (
    <div style={{
      padding: '2rem',
      fontFamily: 'Inter, system-ui, sans-serif',
      backgroundColor: '#f8fafc',
      minHeight: '100vh'
    }}>
      {/* Sticky Header */}
      <div style={{
        position: 'sticky',
        top: 0,
        backgroundColor: '#ffffff',
        zIndex: 50,
        margin: '-2rem -2rem 2rem -2rem',
        padding: '1rem 2rem',
        borderBottom: '1px solid #e2e8f0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)'
      }}>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#6b7280', display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
            <span style={{ cursor: 'pointer' }} onClick={handleCancelClick}>Inventory</span>
            <span>/</span>
            <span style={{ cursor: 'pointer' }} onClick={handleCancelClick}>Orders</span>
            <span>/</span>
            <span style={{ fontWeight: 600, color: '#111827' }}>Create</span>
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0.25rem 0 0 0', color: '#0f172a' }}>
            Create Inventory Order
          </h2>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Button variant="secondary" onClick={handleCancelClick} disabled={saving}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit} disabled={saving}>
            {saving ? 'Creating...' : 'Create Order'}
          </Button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* SECTION 1: ORDER REFERENCE & CUSTOMER DETAILS */}
        <div style={cardStyle}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem', marginBottom: '1.25rem', color: '#1e293b' }}>
            Order Details
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxWidth: '480px' }}>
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
                  padding: '0 1rem',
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
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Enter or scan the order reference number / customer name for this inventory order.
            </div>
          </div>
        </div>

        {/* SECTION 2 & 3: ADD ITEM + LINE ITEMS */}
        <div style={cardStyle}>
          {renderAddItemForm()}
          <InventoryOrderLineItems lineItems={lineItems} removeLineItem={removeLineItem} variant="desktop" />
        </div>

      </div>
    </div>
  );
};
