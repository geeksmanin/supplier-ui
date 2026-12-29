import React from 'react';
import {
  Button,
  Select,
  DraftBanner,
  ChevronLeftIcon,
  GridIcon,
  PackageIcon,
  DollarSignIcon,
  LayersIcon,
} from '@geeksman/core-ui';
import { VariantFormPageProps } from './VariantFormPage';
import { variantFormStyles } from './VariantFormPage.styles';
import { VariantFormDesktopSections } from './VariantFormDesktopSections';

const cardTitleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '0.98rem',
  fontWeight: 700,
  color: 'var(--color-text-primary, #0f172a)',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
};

export const VariantFormPageDesktop: React.FC<VariantFormPageProps> = ({
  isEdit,
  loading,
  formData,
  handleChange,
  productsList,
  attributesList,
  isBulkMode,
  setIsBulkMode,
  bulkSelectedValues,
  setBulkSelectedValues,
  generatedVariants,
  setGeneratedVariants,
  handleSubmit,
  handleCancel,
  hasDraft,
  draftTime,
  handleRestoreDraft,
  handleDismissDraft,
}) => {
  const {
    inputStyle,
    inlineFieldRowStyle,
    inlineLabelStyle,
    inlineInputWrapperStyle,
    checkboxFieldRowStyle,
    checkboxInputStyle,
    checkboxLabelStyle,
    desktopCardStyle,
    cardHeaderStyle,
  } = variantFormStyles;

  return (
    <div style={{ width: '100%', minHeight: '100vh', backgroundColor: 'var(--color-bg-subtle, #f8fafc)', fontFamily: 'Inter, system-ui, sans-serif', display: 'flex', flexDirection: 'column' }}>
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          backgroundColor: 'var(--color-surface, #ffffff)',
          borderBottom: '1px solid var(--color-border, #e2e8f0)',
          padding: '0.85rem 2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            type="button"
            onClick={handleCancel}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              border: '1px solid var(--color-border, #e2e8f0)',
              backgroundColor: 'var(--color-bg-subtle, #f8fafc)',
              cursor: 'pointer',
              color: 'var(--color-text-secondary, #475569)',
            }}
          >
            <ChevronLeftIcon size={18} strokeWidth={2.5} />
          </button>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-text-primary, #0f172a)' }}>
              {isEdit ? 'Edit Variant' : isBulkMode ? 'Auto-Generate Product Variants' : 'Create Variant'}
            </h1>
            <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: 'var(--color-text-muted, #64748b)' }}>
              {isEdit ? 'Modify existing variant configuration and attributes' : 'Configure variant SKUs, option attributes, pricing and tracking parameters'}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {!isEdit && (
            <button
              type="button"
              onClick={() => setIsBulkMode(!isBulkMode)}
              style={{
                padding: '0.5rem 0.85rem',
                borderRadius: '8px',
                border: '1px solid var(--color-border, #cbd5e1)',
                backgroundColor: isBulkMode ? 'var(--color-primary-bg, #eff6ff)' : 'var(--color-surface, #ffffff)',
                color: isBulkMode ? 'var(--color-primary, #1d4ed8)' : 'var(--color-text-secondary, #475569)',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <GridIcon size={15} strokeWidth={2} />
              {isBulkMode ? 'Single Variant Mode' : 'Bulk Attribute Matrix'}
            </button>
          )}

          <Button variant="ghost" onClick={handleCancel} disabled={loading} style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={loading} style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
            {loading ? 'Saving...' : isBulkMode ? 'Generate Variants' : isEdit ? 'Update Variant' : 'Save Variant'}
          </Button>
        </div>
      </div>

      {!isEdit && hasDraft && (
        <div style={{ padding: '1rem 2rem 0 2rem' }}>
          <DraftBanner draftTime={draftTime} onRestore={handleRestoreDraft} onDiscard={handleDismissDraft} />
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ padding: '1.5rem 2rem 3rem 2rem', width: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem', boxSizing: 'border-box' }}>
        <div style={desktopCardStyle}>
          <div style={cardHeaderStyle}>
            <h3 style={cardTitleStyle}>
              <PackageIcon size={18} color="var(--color-primary, #2563eb)" strokeWidth={2.2} />
              Basic Information
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Parent Product *</label>
              <div style={inlineInputWrapperStyle}>
                <Select
                  value={formData.productId}
                  onChange={(val) => handleChange({ productId: String(val) })}
                  options={productsList.map((p) => ({ value: p.id, label: p.name }))}
                  placeholder="Select Parent Product..."
                  disabled={isEdit}
                />
              </div>
            </div>
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Variant Name *</label>
              <div style={inlineInputWrapperStyle}>
                <input required placeholder="e.g. Acme Widget (Red / Large)" value={formData.name} onChange={(e) => handleChange({ name: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>SKU Code</label>
              <div style={inlineInputWrapperStyle}>
                <input placeholder="e.g. ACME-RED-LG" value={formData.sku} onChange={(e) => handleChange({ sku: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Barcodes (Comma Separated)</label>
              <div style={inlineInputWrapperStyle}>
                <input placeholder="e.g. 8901234567890, 8901234567891" value={formData.barcodes} onChange={(e) => handleChange({ barcodes: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Dimensions (L x W x H)</label>
              <div style={inlineInputWrapperStyle}>
                <input placeholder="e.g. 10x15x5 cm" value={formData.dimensions} onChange={(e) => handleChange({ dimensions: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Weight (kg)</label>
              <div style={inlineInputWrapperStyle}>
                <input type="number" step="0.001" placeholder="0.000" value={formData.weight || ''} onChange={(e) => handleChange({ weight: parseFloat(e.target.value) || 0 })} style={inputStyle} />
              </div>
            </div>
          </div>

          <div style={inlineFieldRowStyle}>
            <label style={inlineLabelStyle}>Description</label>
            <div style={inlineInputWrapperStyle}>
              <textarea
                placeholder="Enter variant specific description or specifications..."
                value={formData.description}
                onChange={(e) => handleChange({ description: e.target.value })}
                style={{ ...inputStyle, minHeight: '70px', height: 'auto', resize: 'vertical' }}
              />
            </div>
          </div>
        </div>

        <div style={desktopCardStyle}>
          <div style={cardHeaderStyle}>
            <h3 style={cardTitleStyle}>
              <DollarSignIcon size={18} color="var(--color-primary, #2563eb)" strokeWidth={2.2} />
              Pricing &amp; Valuation
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem', alignItems: 'center' }}>
            <div style={checkboxFieldRowStyle}>
              <input id="isPricelistManaged" type="checkbox" checked={formData.isPricelistManaged} onChange={(e) => handleChange({ isPricelistManaged: e.target.checked })} style={checkboxInputStyle} />
              <label htmlFor="isPricelistManaged" style={checkboxLabelStyle}>Price Managed via Price Lists</label>
            </div>
            <div style={checkboxFieldRowStyle}>
              <input id="isBatchLevelPricingEnabled" type="checkbox" checked={formData.isBatchLevelPricingEnabled} onChange={(e) => handleChange({ isBatchLevelPricingEnabled: e.target.checked })} style={checkboxInputStyle} />
              <label htmlFor="isBatchLevelPricingEnabled" style={checkboxLabelStyle}>Enable Batch-Level Pricing</label>
            </div>
            {!formData.isPricelistManaged && (
              <>
                <div style={inlineFieldRowStyle}>
                  <label style={inlineLabelStyle}>Maximum Retail Price (MRP ₹)</label>
                  <div style={inlineInputWrapperStyle}>
                    <input type="number" step="0.01" placeholder="0.00" value={formData.mrp || ''} onChange={(e) => handleChange({ mrp: parseFloat(e.target.value) || 0 })} style={inputStyle} />
                  </div>
                </div>
                <div style={inlineFieldRowStyle}>
                  <label style={inlineLabelStyle}>Sale Price (₹)</label>
                  <div style={inlineInputWrapperStyle}>
                    <input type="number" step="0.01" placeholder="0.00" value={formData.salePrice || ''} onChange={(e) => handleChange({ salePrice: parseFloat(e.target.value) || 0 })} style={inputStyle} />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div style={desktopCardStyle}>
          <div style={cardHeaderStyle}>
            <h3 style={cardTitleStyle}>
              <LayersIcon size={18} color="var(--color-primary, #2563eb)" strokeWidth={2.2} />
              Inventory &amp; Tracking Rules
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
            <div style={checkboxFieldRowStyle}>
              <input
                id="isBatchTrackingEnabled"
                type="checkbox"
                checked={formData.isBatchTrackingEnabled}
                onChange={(e) => {
                  const checked = e.target.checked;
                  handleChange({ isBatchTrackingEnabled: checked, ...(checked ? {} : { isExpiryEnabled: false }) });
                }}
                style={checkboxInputStyle}
              />
              <label htmlFor="isBatchTrackingEnabled" style={checkboxLabelStyle}>Enable Batch Tracking</label>
            </div>
            {formData.isBatchTrackingEnabled && (
              <div style={checkboxFieldRowStyle}>
                <input id="isExpiryEnabled" type="checkbox" checked={formData.isExpiryEnabled} onChange={(e) => handleChange({ isExpiryEnabled: e.target.checked })} style={checkboxInputStyle} />
                <label htmlFor="isExpiryEnabled" style={checkboxLabelStyle}>Enable Expiry Tracking</label>
              </div>
            )}
            <div style={checkboxFieldRowStyle}>
              <input id="isSerialTrackingEnabled" type="checkbox" checked={formData.isSerialTrackingEnabled} onChange={(e) => handleChange({ isSerialTrackingEnabled: e.target.checked })} style={checkboxInputStyle} />
              <label htmlFor="isSerialTrackingEnabled" style={checkboxLabelStyle}>Enable Serial Number Tracking</label>
            </div>
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Minimum Order Quantity (MOQ)</label>
              <div style={inlineInputWrapperStyle}>
                <input type="number" min="0" placeholder="0" value={formData.minOrderQuantity || ''} onChange={(e) => handleChange({ minOrderQuantity: parseFloat(e.target.value) || 0 })} style={inputStyle} />
              </div>
            </div>
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Order Multiple</label>
              <div style={inlineInputWrapperStyle}>
                <input type="number" min="1" placeholder="1" value={formData.orderMultiple || ''} onChange={(e) => handleChange({ orderMultiple: parseFloat(e.target.value) || 1 })} style={inputStyle} />
              </div>
            </div>
          </div>
        </div>

        <VariantFormDesktopSections
          formData={formData}
          handleChange={handleChange}
          attributesList={attributesList}
          isBulkMode={isBulkMode}
          bulkSelectedValues={bulkSelectedValues}
          setBulkSelectedValues={setBulkSelectedValues}
          generatedVariants={generatedVariants}
          setGeneratedVariants={setGeneratedVariants}
        />

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', padding: '1rem 0' }}>
          <Button variant="ghost" onClick={handleCancel} disabled={loading}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit} disabled={loading} style={{ padding: '0.6rem 1.5rem' }}>
            {loading ? 'Saving...' : isBulkMode ? 'Generate Variants' : isEdit ? 'Update Variant' : 'Save Variant'}
          </Button>
        </div>
      </form>
    </div>
  );
};
