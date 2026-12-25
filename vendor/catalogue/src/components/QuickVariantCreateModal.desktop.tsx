import React from 'react';
import { X, Plus, Sparkles } from 'lucide-react';
import { Button, Input, Select } from '@geeksman/core-ui';
import { QuickVariantCreateViewProps } from './QuickVariantCreateModal.types';

export const QuickVariantCreateModalDesktop: React.FC<QuickVariantCreateViewProps> = ({
  isOpen,
  productName,
  attributesList,
  loadingAttributes,
  submitting,
  selectedAttrs,
  effectiveName,
  skuCode,
  mrp,
  purchaseRate,
  salePrice,
  barcode,
  errorMsg,
  onAttrChange,
  onNameChange,
  onSkuChange,
  onMrpChange,
  onPurchaseRateChange,
  onSalePriceChange,
  onBarcodeChange,
  onSubmit,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      data-testid="quick-variant-create-modal"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1050,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(2px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          width: '100%',
          maxWidth: '500px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 18px',
            borderBottom: '1px solid #e2e8f0',
            backgroundColor: '#f8fafc',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={18} color="#4f46e5" />
            <div>
              <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
                Create New Variant
              </h3>
              <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b' }}>
                Product: <strong>{productName}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b', padding: '4px' }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {errorMsg && (
            <div
              data-testid="quick-variant-error"
              style={{
                padding: '8px 10px',
                borderRadius: '6px',
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                fontSize: '0.78rem',
                fontWeight: 600,
              }}
            >
              {errorMsg}
            </div>
          )}

          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '6px', textTransform: 'uppercase' }}>
              Attributes
            </div>
            {loadingAttributes ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div style={{ height: '36px', borderRadius: '6px', backgroundColor: '#f1f5f9' }} />
                <div style={{ height: '36px', borderRadius: '6px', backgroundColor: '#f1f5f9' }} />
              </div>
            ) : attributesList.length === 0 ? (
              <div style={{ fontSize: '0.8rem', color: '#94a3b8', padding: '4px 0' }}>No attributes configured.</div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {attributesList.map((attr) => {
                  const attrId = String(attr.id);
                  const options = (attr.values || []).map((v) => ({ value: String(v.id), label: v.value }));
                  return (
                    <div key={attrId}>
                      <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                        {attr.name}
                      </label>
                      <Select
                        value={selectedAttrs[attrId] || ''}
                        onChange={(val: string) => onAttrChange(attrId, val)}
                        options={[{ value: '', label: `Select ${attr.name}` }, ...options]}
                        placeholder={`Select ${attr.name}`}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
              Variant Name <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <Input
              data-testid="quick-variant-name-input"
              autoFocus
              value={effectiveName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => onNameChange(e.target.value)}
              placeholder="e.g. T-Shirt - Red / L"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>SKU Code</label>
              <Input data-testid="quick-variant-sku-input" value={skuCode} onChange={(e: React.ChangeEvent<HTMLInputElement>) => onSkuChange(e.target.value)} placeholder="Auto or manual SKU" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Barcode</label>
              <Input data-testid="quick-variant-barcode-input" value={barcode} onChange={(e: React.ChangeEvent<HTMLInputElement>) => onBarcodeChange(e.target.value)} placeholder="Optional Barcode" />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>MRP</label>
              <Input data-testid="quick-variant-mrp-input" type="number" min="0" step="0.01" value={mrp} onChange={(e: React.ChangeEvent<HTMLInputElement>) => onMrpChange(e.target.value)} placeholder="0.00" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Purchase Rate</label>
              <Input data-testid="quick-variant-purchase-rate-input" type="number" min="0" step="0.01" value={purchaseRate} onChange={(e: React.ChangeEvent<HTMLInputElement>) => onPurchaseRateChange(e.target.value)} placeholder="0.00" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Sale Price</label>
              <Input data-testid="quick-variant-sale-price-input" type="number" min="0" step="0.01" value={salePrice} onChange={(e: React.ChangeEvent<HTMLInputElement>) => onSalePriceChange(e.target.value)} placeholder="0.00" />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px', paddingTop: '12px', borderTop: '1px solid #e2e8f0' }}>
            <Button type="button" variant="secondary" onClick={onClose} disabled={submitting}>Cancel</Button>
            <Button type="submit" data-testid="quick-variant-submit-btn" disabled={submitting || !effectiveName.trim()}>
              <Plus size={15} style={{ marginRight: '4px' }} />
              {submitting ? 'Creating...' : 'Create & Select'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
