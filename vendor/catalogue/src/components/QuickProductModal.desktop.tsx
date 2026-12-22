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

export const QuickProductModalDesktop: React.FC<QuickProductModalViewProps> = ({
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
      data-testid="quick-product-modal"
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
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '560px',
          maxHeight: '90vh',
          backgroundColor: '#ffffff',
          borderRadius: '14px',
          boxShadow: '0 20px 45px rgba(15, 23, 42, 0.25)',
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
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} onKeyDown={onFormKeyDown} style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {error && (
            <div
              role="alert"
              data-testid="quick-product-error"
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

          <div style={{ display: 'grid', gridTemplateColumns: fieldConfig.showProductType ? '1fr 150px' : '1fr', gap: '10px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                Product Name <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <Input
                autoFocus
                data-testid="quick-product-name"
                value={name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                placeholder="Enter product name"
                required
              />
            </div>

            {fieldConfig.showProductType && (
              <div data-testid="quick-product-type">
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                  Product Type <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <Select
                  value={productType}
                  onChange={(val: string) => setProductType(val)}
                  options={PRODUCT_TYPE_OPTIONS}
                />
              </div>
            )}
          </div>

          {(fieldConfig.showCategory || fieldConfig.showGroup || fieldConfig.showBrand) && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px' }}>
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
              {fieldConfig.showGroup && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Group
                  </label>
                  <Select
                    value={groupId}
                    onChange={(val: string) => setGroupId(val)}
                    options={groups.map((g) => ({ value: g.id, label: g.name }))}
                    placeholder="Select Group"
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
                    placeholder="Select Brand"
                  />
                </div>
              )}
            </div>
          )}

          {(fieldConfig.showUnit || fieldConfig.showSku || fieldConfig.showHsn || fieldConfig.showGstRate) && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '10px' }}>
              {fieldConfig.showUnit && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Unit
                  </label>
                  <Input
                    data-testid="quick-product-unit"
                    value={unit}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUnit(e.target.value.toUpperCase())}
                    placeholder="PCS"
                  />
                </div>
              )}
              {fieldConfig.showSku && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    SKU Code
                  </label>
                  <Input
                    data-testid="quick-product-sku"
                    value={sku}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSku(e.target.value)}
                    placeholder="Auto or custom"
                  />
                </div>
              )}
              {fieldConfig.showHsn && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    HSN / SAC
                  </label>
                  <Input
                    data-testid="quick-product-hsn"
                    value={hsn}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setHsn(e.target.value)}
                    placeholder="e.g. 3004"
                  />
                </div>
              )}
              {fieldConfig.showGstRate && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    GST %
                  </label>
                  <Input
                    data-testid="quick-product-gst"
                    type="number"
                    step="0.01"
                    value={gstRate}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setGstRate(e.target.value)}
                    placeholder="18"
                  />
                </div>
              )}
            </div>
          )}

          {(fieldConfig.showMrp || fieldConfig.showSalePrice || fieldConfig.showPurchasePrice) && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
              {fieldConfig.showMrp && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    MRP
                  </label>
                  <Input
                    data-testid="quick-product-mrp"
                    type="number"
                    step="0.01"
                    value={mrp}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMrp(e.target.value)}
                    placeholder="0.00"
                  />
                </div>
              )}
              {fieldConfig.showSalePrice && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Sale Price
                  </label>
                  <Input
                    data-testid="quick-product-sale-price"
                    type="number"
                    step="0.01"
                    value={salePrice}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSalePrice(e.target.value)}
                    placeholder="0.00"
                  />
                </div>
              )}
              {fieldConfig.showPurchasePrice && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Purchase Price
                  </label>
                  <Input
                    data-testid="quick-product-purchase-price"
                    type="number"
                    step="0.01"
                    value={purchasePrice}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPurchasePrice(e.target.value)}
                    placeholder="0.00"
                  />
                </div>
              )}
            </div>
          )}

          {fieldConfig.showDescription && (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                Description
              </label>
              <Input
                data-testid="quick-product-description"
                value={description}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDescription(e.target.value)}
                placeholder="Optional product description"
              />
            </div>
          )}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: '10px',
              borderTop: '1px solid #e2e8f0',
              marginTop: '4px',
            }}
          >
            <button
              type="button"
              data-testid="quick-product-full-form-link"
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
              <Button type="submit" variant="primary" disabled={saving} data-testid="quick-product-save">
                {saving ? 'Saving...' : 'Save Product'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
