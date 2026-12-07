import React from 'react';
import { Button, Select, ImageUpload, DraftBanner } from '@geeksman/core-ui';
import { VariantFormPageProps } from './VariantFormPage';

export const VariantFormPageMobile: React.FC<VariantFormPageProps> = ({
  isEdit,
  loading,
  formData,
  handleChange,
  productsList,
  attributesList,
  handleSubmit,
  handleCancel,
  hasDraft,
  draftTime,
  handleRestoreDraft,
  handleDismissDraft,
}) => {
  const inputStyle: React.CSSProperties = {
    padding: '0.5rem 0.75rem',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    fontSize: '0.875rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
    height: '38px',
    backgroundColor: '#ffffff',
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: '#ffffff',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
    width: '100%',
    boxSizing: 'border-box',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 700,
    color: '#334155',
    marginBottom: '0.2rem',
  };

  return (
    <div
      style={{
        width: '100%',
        minHeight: '100vh',
        backgroundColor: '#f8fafc',
        fontFamily: 'Inter, system-ui, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        paddingBottom: '80px',
      }}
    >
      {/* MOBILE TOP BAR */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          padding: '0.75rem 1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
        }}
      >
        <button
          type="button"
          onClick={handleCancel}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            border: '1px solid #e2e8f0',
            backgroundColor: '#f8fafc',
            cursor: 'pointer',
            color: '#475569',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
            {isEdit ? 'Edit Variant' : 'Create Variant'}
          </h1>
        </div>
      </div>

      {/* DRAFT RESTORATION BANNER */}
      {!isEdit && hasDraft && (
        <div style={{ padding: '0.75rem 1rem 0 1rem' }}>
          <DraftBanner
            draftTime={draftTime}
            onRestore={handleRestoreDraft}
            onDiscard={handleDismissDraft}
          />
        </div>
      )}

      {/* FORM BODY */}
      <form
        onSubmit={handleSubmit}
        style={{
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}
      >
        {/* BASIC DETAILS CARD */}
        <div style={cardStyle}>
          <h3 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>
            Basic Information
          </h3>

          <div>
            <label style={labelStyle}>Parent Product *</label>
            <Select
              value={formData.productId}
              onChange={(val) => handleChange({ productId: String(val) })}
              options={productsList.map(p => ({ value: p.id, label: p.name }))}
              placeholder="Select Product..."
              disabled={isEdit}
            />
          </div>

          <div>
            <label style={labelStyle}>Variant Name *</label>
            <input
              required
              placeholder="e.g. Acme Widget (Red)"
              value={formData.name}
              onChange={(e) => handleChange({ name: e.target.value })}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>SKU Code</label>
            <input
              placeholder="e.g. ACME-RED"
              value={formData.sku}
              onChange={(e) => handleChange({ sku: e.target.value })}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Barcodes</label>
            <input
              placeholder="e.g. 12345, 67890"
              value={formData.barcodes}
              onChange={(e) => handleChange({ barcodes: e.target.value })}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Dimensions (L x W x H)</label>
            <input
              placeholder="e.g. 10x15x5 cm"
              value={formData.dimensions}
              onChange={(e) => handleChange({ dimensions: e.target.value })}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Weight (kg)</label>
            <input
              type="number"
              step="0.001"
              placeholder="0.000"
              value={formData.weight || ''}
              onChange={(e) => handleChange({ weight: parseFloat(e.target.value) || 0 })}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Description</label>
            <textarea
              placeholder="Variant description..."
              value={formData.description}
              onChange={(e) => handleChange({ description: e.target.value })}
              style={{
                ...inputStyle,
                minHeight: '60px',
                height: 'auto',
                resize: 'vertical',
              }}
            />
          </div>
        </div>

        {/* PRICING CARD */}
        <div style={cardStyle}>
          <h3 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>
            Pricing
          </h3>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              id="mobPricelistManaged"
              type="checkbox"
              checked={formData.isPricelistManaged}
              onChange={(e) => handleChange({ isPricelistManaged: e.target.checked })}
              style={{ width: '16px', height: '16px' }}
            />
            <label htmlFor="mobPricelistManaged" style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155' }}>
              Pricelist Managed
            </label>
          </div>

          {!formData.isPricelistManaged && (
            <>
              <div>
                <label style={labelStyle}>MRP (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.mrp || ''}
                  onChange={(e) => handleChange({ mrp: parseFloat(e.target.value) || 0 })}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Sale Price (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.salePrice || ''}
                  onChange={(e) => handleChange({ salePrice: parseFloat(e.target.value) || 0 })}
                  style={inputStyle}
                />
              </div>
            </>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              id="mobBatchLevelPricing"
              type="checkbox"
              checked={formData.isBatchLevelPricingEnabled}
              onChange={(e) => handleChange({ isBatchLevelPricingEnabled: e.target.checked })}
              style={{ width: '16px', height: '16px' }}
            />
            <label htmlFor="mobBatchLevelPricing" style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155' }}>
              Batch-Level Pricing
            </label>
          </div>
        </div>

        {/* INVENTORY CARD */}
        <div style={cardStyle}>
          <h3 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>
            Inventory & Tracking
          </h3>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              id="mobBatchTracking"
              type="checkbox"
              checked={formData.isBatchTrackingEnabled}
              onChange={(e) => {
                const checked = e.target.checked;
                handleChange({
                  isBatchTrackingEnabled: checked,
                  ...(checked ? {} : { isExpiryEnabled: false }),
                });
              }}
              style={{ width: '16px', height: '16px' }}
            />
            <label htmlFor="mobBatchTracking" style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155' }}>
              Batch Tracking
            </label>
          </div>

          {formData.isBatchTrackingEnabled && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                id="mobExpiryTracking"
                type="checkbox"
                checked={formData.isExpiryEnabled}
                onChange={(e) => handleChange({ isExpiryEnabled: e.target.checked })}
                style={{ width: '16px', height: '16px' }}
              />
              <label htmlFor="mobExpiryTracking" style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155' }}>
                Expiry Tracking
              </label>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              id="mobSerialTracking"
              type="checkbox"
              checked={formData.isSerialTrackingEnabled}
              onChange={(e) => handleChange({ isSerialTrackingEnabled: e.target.checked })}
              style={{ width: '16px', height: '16px' }}
            />
            <label htmlFor="mobSerialTracking" style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155' }}>
              Serial Tracking
            </label>
          </div>

          <div>
            <label style={labelStyle}>Min Order Quantity</label>
            <input
              type="number"
              placeholder="0"
              value={formData.minOrderQuantity || ''}
              onChange={(e) => handleChange({ minOrderQuantity: parseFloat(e.target.value) || 0 })}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Order Multiple</label>
            <input
              type="number"
              placeholder="1"
              value={formData.orderMultiple || ''}
              onChange={(e) => handleChange({ orderMultiple: parseFloat(e.target.value) || 1 })}
              style={inputStyle}
            />
          </div>
        </div>

        {/* ATTRIBUTES CARD */}
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>
              Option Attributes
            </h3>
            <button
              type="button"
              onClick={() => handleChange({ selectedAttrs: [...formData.selectedAttrs, { attributeId: '', valueId: '' }] })}
              style={{
                padding: '0.25rem 0.5rem',
                backgroundColor: '#f1f5f9',
                border: '1px solid #cbd5e1',
                borderRadius: '6px',
                fontSize: '0.72rem',
                fontWeight: 700,
                color: '#334155',
              }}
            >
              + Add
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {formData.selectedAttrs.map((sa, idx) => {
              const attrObj = attributesList.find((a) => String(a.id) === sa.attributeId);
              const availableValues = attrObj ? attrObj.values : [];
              return (
                <div
                  key={(sa as any).id || sa.attributeId || `attr_${idx}`}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem',
                    backgroundColor: '#f8fafc',
                    padding: '0.5rem',
                    borderRadius: '6px',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <Select
                    value={sa.attributeId}
                    onChange={(val) => {
                      const newAttrs = [...formData.selectedAttrs];
                      newAttrs[idx].attributeId = String(val);
                      newAttrs[idx].valueId = '';
                      handleChange({ selectedAttrs: newAttrs });
                    }}
                    placeholder="Select Attribute..."
                    options={attributesList.map((a) => ({ value: String(a.id), label: a.name }))}
                  />

                  <Select
                    value={sa.valueId}
                    onChange={(val) => {
                      const newAttrs = [...formData.selectedAttrs];
                      newAttrs[idx].valueId = String(val);
                      handleChange({ selectedAttrs: newAttrs });
                    }}
                    placeholder="Select Value..."
                    disabled={!sa.attributeId}
                    options={(availableValues || []).map((v: any) => ({ value: String(v.id), label: v.value }))}
                  />

                  <button
                    type="button"
                    onClick={() => {
                      handleChange({
                        selectedAttrs: formData.selectedAttrs.filter((_, i) => i !== idx),
                      });
                    }}
                    style={{
                      border: 'none',
                      backgroundColor: '#fef2f2',
                      color: '#dc2626',
                      padding: '4px',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      alignSelf: 'flex-end',
                      cursor: 'pointer',
                    }}
                  >
                    Remove
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* MEDIA CARD */}
        <div style={cardStyle}>
          <h3 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>
            Variant Media
          </h3>
          <ImageUpload
            folder="variant-images"
            label="Variant Media"
            value={formData.imagePaths}
            onChange={(urls) => handleChange({ imagePaths: urls })}
            multiple
            maxFiles={5}
          />
        </div>
      </form>

      {/* MOBILE STICKY BOTTOM BAR */}
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          backgroundColor: '#ffffff',
          borderTop: '1px solid #e2e8f0',
          padding: '0.75rem 1rem',
          display: 'flex',
          gap: '0.75rem',
          boxShadow: '0 -2px 10px rgba(0,0,0,0.05)',
        }}
      >
        <Button variant="ghost" onClick={handleCancel} disabled={loading} style={{ flex: 1 }}>
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={handleSubmit}
          disabled={loading}
          style={{
            flex: 2,
            backgroundColor: '#2563eb',
            color: '#ffffff',
          }}
        >
          {loading ? 'Saving...' : isEdit ? 'Update Variant' : 'Save Variant'}
        </Button>
      </div>
    </div>
  );
};
