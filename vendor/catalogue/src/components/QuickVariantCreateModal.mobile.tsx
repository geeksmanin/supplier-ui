import React from 'react';
import { Plus } from 'lucide-react';
import { Button, Input, Select, MobileBottomBanner } from '@geeksman/core-ui';
import { QuickVariantCreateViewProps } from './QuickVariantCreateModal.types';

export const QuickVariantCreateModalMobile: React.FC<QuickVariantCreateViewProps> = ({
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
  return (
    <MobileBottomBanner isOpen={isOpen} onClose={onClose} title={`New Variant — ${productName}`}>
      <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingBottom: '12px' }}>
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
        {loadingAttributes ? (
          <div style={{ height: '38px', borderRadius: '6px', backgroundColor: '#f1f5f9' }} />
        ) : (
          attributesList.map((attr) => {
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
          })
        )}

        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
            Variant Name <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <Input
            data-testid="quick-variant-name-input"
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

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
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

        <Button type="submit" data-testid="quick-variant-submit-btn" disabled={submitting || !effectiveName.trim()} style={{ width: '100%' }}>
          <Plus size={15} style={{ marginRight: '4px' }} />
          {submitting ? 'Creating...' : 'Create & Select'}
        </Button>
      </form>
    </MobileBottomBanner>
  );
};
