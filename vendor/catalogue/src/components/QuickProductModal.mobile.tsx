import React from 'react';
import { ExternalLink, PackagePlus, X } from 'lucide-react';
import { Button, Input, Select } from '@geeksman/core-ui';
import { QuickProductModalViewProps } from './QuickProductModal.types';

const PRODUCT_TYPE_OPTIONS = [
  { value: 'product', label: 'Standard Product' },
  { value: 'service', label: 'Service' },
  { value: 'refillable', label: 'Refillable Gas / Liquid' },
  { value: 'container', label: 'Returnable Container' },
  { value: 'subscription', label: 'Subscription' },
  { value: 'addon', label: 'Addon Product' },
];

export const QuickProductModalMobile: React.FC<QuickProductModalViewProps> = ({
  isOpen,
  fieldConfig,
  name,
  setName,
  productType,
  setProductType,
  categoryId,
  setCategoryId,
  categories,
  groupId,
  setGroupId,
  groups,
  brandId,
  setBrandId,
  brands,
  unit,
  setUnit,
  sku,
  setSku,
  hsn,
  setHsn,
  gstRate,
  setGstRate,
  mrp,
  setMrp,
  salePrice,
  setSalePrice,
  purchasePrice,
  setPurchasePrice,
  description,
  setDescription,
  saving,
  error,
  onOpenFullForm,
  onClose,
  onSubmit,
  onFormKeyDown,
}) => {
  if (!isOpen) return null;

  return (
    <div
      data-testid="quick-product-modal-mobile"
      role="dialog"
      aria-modal="true"
      aria-label="Quick Add Product"
      onKeyDown={(e) => {
        if (e.key !== 'Escape') {
          e.stopPropagation();
        }
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1100,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: '100%',
          maxHeight: '90vh',
          backgroundColor: '#ffffff',
          borderTopLeftRadius: '18px',
          borderTopRightRadius: '18px',
          boxShadow: '0 -10px 35px rgba(15, 23, 42, 0.25)',
          overflowY: 'auto',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1rem 1.25rem',
            borderBottom: '1px solid #e2e8f0',
            backgroundColor: '#f8fafc',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: '#0f172a' }}>
            <PackagePlus size={18} color="#2563eb" />
            <span>Quick Add Product</span>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={onSubmit} onKeyDown={onFormKeyDown} style={{ padding: '1rem 1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {error && (
            <div
              role="alert"
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                fontSize: '0.82rem',
              }}
            >
              {error}
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
              Product Name <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <Input
              value={name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
              placeholder="Enter product name"
              required
            />
          </div>

          {fieldConfig.showProductType && (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                Product Type <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <Select value={productType} onChange={(val: string) => setProductType(val)} options={PRODUCT_TYPE_OPTIONS} />
            </div>
          )}

          {fieldConfig.showCategory && (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                Category
              </label>
              <Select
                value={categoryId}
                onChange={(val: string) => setCategoryId(val)}
                options={categories.map((c) => ({ value: c.id, label: c.name }))}
                placeholder="Select Category"
              />
            </div>
          )}

          {(fieldConfig.showGroup || fieldConfig.showBrand) && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              {fieldConfig.showGroup && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Group
                  </label>
                  <Select
                    value={groupId}
                    onChange={(val: string) => setGroupId(val)}
                    options={groups.map((g) => ({ value: g.id, label: g.name }))}
                    placeholder="Group"
                  />
                </div>
              )}
              {fieldConfig.showBrand && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Brand
                  </label>
                  <Select
                    value={brandId}
                    onChange={(val: string) => setBrandId(val)}
                    options={brands.map((b) => ({ value: b.id, label: b.name }))}
                    placeholder="Brand"
                  />
                </div>
              )}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {fieldConfig.showUnit && (
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                  Unit
                </label>
                <Input value={unit} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUnit(e.target.value.toUpperCase())} />
              </div>
            )}
            {fieldConfig.showSku && (
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                  SKU Code
                </label>
                <Input value={sku} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSku(e.target.value)} />
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {fieldConfig.showHsn && (
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                  HSN / SAC
                </label>
                <Input value={hsn} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setHsn(e.target.value)} />
              </div>
            )}
            {fieldConfig.showGstRate && (
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                  GST %
                </label>
                <Input type="number" step="0.01" value={gstRate} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setGstRate(e.target.value)} />
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
            {fieldConfig.showMrp && (
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                  MRP
                </label>
                <Input type="number" step="0.01" value={mrp} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMrp(e.target.value)} />
              </div>
            )}
            {fieldConfig.showSalePrice && (
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                  Sale
                </label>
                <Input type="number" step="0.01" value={salePrice} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSalePrice(e.target.value)} />
              </div>
            )}
            {fieldConfig.showPurchasePrice && (
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                  Purchase
                </label>
                <Input type="number" step="0.01" value={purchasePrice} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPurchasePrice(e.target.value)} />
              </div>
            )}
          </div>

          {fieldConfig.showDescription && (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                Description
              </label>
              <Input value={description} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDescription(e.target.value)} />
            </div>
          )}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: '10px',
              borderTop: '1px solid #e2e8f0',
            }}
          >
            <button
              type="button"
              onClick={onOpenFullForm}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                background: 'none',
                border: 'none',
                padding: 0,
                color: '#2563eb',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <span>Full Form</span>
              <ExternalLink size={12} />
            </button>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Product'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
