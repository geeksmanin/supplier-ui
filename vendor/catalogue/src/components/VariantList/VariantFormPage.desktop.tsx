import React from 'react';
import { Button, Select, ImageUpload, DraftBanner } from '@geeksman/core-ui';
import { VariantFormPageProps } from './VariantFormPage';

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
  const inputStyle: React.CSSProperties = {
    padding: '0.5rem 0.75rem',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    fontSize: '0.875rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
    height: '38px',
    transition: 'all 0.15s ease',
    backgroundColor: '#ffffff',
  };

  const inlineFieldRowStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '4px',
    width: '100%',
  };

  const inlineLabelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 700,
    color: '#334155',
    marginBottom: '0.25rem',
  };

  const inlineInputWrapperStyle: React.CSSProperties = {
    width: '100%',
  };

  const checkboxFieldRowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    height: '40px',
    marginTop: '24px',
  };

  const checkboxInputStyle: React.CSSProperties = {
    width: '16px',
    height: '16px',
    cursor: 'pointer',
  };

  const checkboxLabelStyle: React.CSSProperties = {
    fontSize: '0.85rem',
    fontWeight: 600,
    color: '#334155',
    cursor: 'pointer',
    userSelect: 'none',
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    padding: '1.5rem',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
    width: '100%',
    boxSizing: 'border-box',
  };

  const cardHeaderStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #f1f5f9',
    paddingBottom: '0.75rem',
  };

  const cardTitleStyle: React.CSSProperties = {
    margin: 0,
    fontSize: '1rem',
    fontWeight: 700,
    color: '#0f172a',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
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
        boxSizing: 'border-box',
      }}
    >
      {/* STICKY ACTION HEADER */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          padding: '0.875rem 2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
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
              border: '1px solid #e2e8f0',
              backgroundColor: '#f8fafc',
              cursor: 'pointer',
              color: '#475569',
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
              {isEdit ? 'Edit Variant' : isBulkMode ? 'Auto-Generate Product Variants' : 'Create Variant'}
            </h1>
            <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: '#64748b' }}>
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
                border: '1px solid #cbd5e1',
                backgroundColor: isBulkMode ? '#eff6ff' : '#ffffff',
                color: isBulkMode ? '#1d4ed8' : '#475569',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
              </svg>
              {isBulkMode ? 'Single Variant Mode' : 'Bulk Attribute Matrix'}
            </button>
          )}

          <Button variant="ghost" onClick={handleCancel} disabled={loading} style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmit}
            disabled={loading}
            style={{
              backgroundColor: '#2563eb',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              minWidth: 'max-content',
            }}
          >
            {loading ? 'Saving...' : isBulkMode ? 'Generate Variants' : isEdit ? 'Update Variant' : 'Save Variant'}
          </Button>
        </div>
      </div>

      {/* DRAFT RESTORATION BANNER */}
      {!isEdit && hasDraft && (
        <div style={{ padding: '1rem 2rem 0 2rem' }}>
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
          padding: '1.5rem 2rem 3rem 2rem',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem',
          boxSizing: 'border-box',
        }}
      >
        {/* CARD 1: BASIC INFORMATION */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <h3 style={cardTitleStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              </svg>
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
                  options={productsList.map(p => ({ value: p.id, label: p.name }))}
                  placeholder="Select Parent Product..."
                  disabled={isEdit}
                />
              </div>
            </div>

            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Variant Name *</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  required
                  placeholder="e.g. Acme Widget (Red / Large)"
                  value={formData.name}
                  onChange={(e) => handleChange({ name: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>SKU Code</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  placeholder="e.g. ACME-RED-LG"
                  value={formData.sku}
                  onChange={(e) => handleChange({ sku: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Barcodes (Comma Separated)</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  placeholder="e.g. 8901234567890, 8901234567891"
                  value={formData.barcodes}
                  onChange={(e) => handleChange({ barcodes: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Dimensions (L x W x H)</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  placeholder="e.g. 10x15x5 cm"
                  value={formData.dimensions}
                  onChange={(e) => handleChange({ dimensions: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Weight (kg)</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  type="number"
                  step="0.001"
                  placeholder="0.000"
                  value={formData.weight || ''}
                  onChange={(e) => handleChange({ weight: parseFloat(e.target.value) || 0 })}
                  style={inputStyle}
                />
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
                style={{
                  ...inputStyle,
                  minHeight: '70px',
                  height: 'auto',
                  resize: 'vertical',
                }}
              />
            </div>
          </div>
        </div>

        {/* CARD 2: PRICING & TAXATION */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <h3 style={cardTitleStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="1" x2="12" y2="23" />
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
              Pricing & Valuation
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem', alignItems: 'center' }}>
            <div style={checkboxFieldRowStyle}>
              <input
                id="isPricelistManaged"
                type="checkbox"
                checked={formData.isPricelistManaged}
                onChange={(e) => handleChange({ isPricelistManaged: e.target.checked })}
                style={checkboxInputStyle}
              />
              <label htmlFor="isPricelistManaged" style={checkboxLabelStyle}>
                Price Managed via Price Lists
              </label>
            </div>

            <div style={checkboxFieldRowStyle}>
              <input
                id="isBatchLevelPricingEnabled"
                type="checkbox"
                checked={formData.isBatchLevelPricingEnabled}
                onChange={(e) => handleChange({ isBatchLevelPricingEnabled: e.target.checked })}
                style={checkboxInputStyle}
              />
              <label htmlFor="isBatchLevelPricingEnabled" style={checkboxLabelStyle}>
                Enable Batch-Level Pricing
              </label>
            </div>

            {!formData.isPricelistManaged && (
              <>
                <div style={inlineFieldRowStyle}>
                  <label style={inlineLabelStyle}>Maximum Retail Price (MRP ₹)</label>
                  <div style={inlineInputWrapperStyle}>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.mrp || ''}
                      onChange={(e) => handleChange({ mrp: parseFloat(e.target.value) || 0 })}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={inlineFieldRowStyle}>
                  <label style={inlineLabelStyle}>Sale Price (₹)</label>
                  <div style={inlineInputWrapperStyle}>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.salePrice || ''}
                      onChange={(e) => handleChange({ salePrice: parseFloat(e.target.value) || 0 })}
                      style={inputStyle}
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* CARD 3: INVENTORY & ORDER RULES */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <h3 style={cardTitleStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
              </svg>
              Inventory & Tracking Rules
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
                  handleChange({
                    isBatchTrackingEnabled: checked,
                    ...(checked ? {} : { isExpiryEnabled: false }),
                  });
                }}
                style={checkboxInputStyle}
              />
              <label htmlFor="isBatchTrackingEnabled" style={checkboxLabelStyle}>
                Enable Batch Tracking
              </label>
            </div>

            {formData.isBatchTrackingEnabled && (
              <div style={checkboxFieldRowStyle}>
                <input
                  id="isExpiryEnabled"
                  type="checkbox"
                  checked={formData.isExpiryEnabled}
                  onChange={(e) => handleChange({ isExpiryEnabled: e.target.checked })}
                  style={checkboxInputStyle}
                />
                <label htmlFor="isExpiryEnabled" style={checkboxLabelStyle}>
                  Enable Expiry Tracking
                </label>
              </div>
            )}

            <div style={checkboxFieldRowStyle}>
              <input
                id="isSerialTrackingEnabled"
                type="checkbox"
                checked={formData.isSerialTrackingEnabled}
                onChange={(e) => handleChange({ isSerialTrackingEnabled: e.target.checked })}
                style={checkboxInputStyle}
              />
              <label htmlFor="isSerialTrackingEnabled" style={checkboxLabelStyle}>
                Enable Serial Number Tracking
              </label>
            </div>

            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Minimum Order Quantity (MOQ)</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={formData.minOrderQuantity || ''}
                  onChange={(e) => handleChange({ minOrderQuantity: parseFloat(e.target.value) || 0 })}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Order Multiple</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  type="number"
                  min="1"
                  placeholder="1"
                  value={formData.orderMultiple || ''}
                  onChange={(e) => handleChange({ orderMultiple: parseFloat(e.target.value) || 1 })}
                  style={inputStyle}
                />
              </div>
            </div>
          </div>
        </div>

        {/* CARD 4: OPTION ATTRIBUTES */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <div>
              <h3 style={cardTitleStyle}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
                Option Attributes
              </h3>
              <p style={{ margin: '2px 0 0 0', fontSize: '0.75rem', color: '#64748b' }}>
                Assign specific attribute variations to distinguish this variant
              </p>
            </div>
            {!isBulkMode && (
              <button
                type="button"
                onClick={() => handleChange({ selectedAttrs: [...formData.selectedAttrs, { attributeId: '', valueId: '' }] })}
                style={{
                  padding: '0.35rem 0.75rem',
                  backgroundColor: '#f1f5f9',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: '#334155',
                  cursor: 'pointer',
                }}
              >
                + Add Attribute
              </button>
            )}
          </div>

          {isBulkMode ? (
            /* BULK ATTRIBUTE MATRIX */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
                {attributesList.map((attr) => {
                  const attrIdStr = String(attr.id);
                  const selectedValIds = bulkSelectedValues[attrIdStr] || [];
                  return (
                    <div
                      key={attr.id}
                      style={{
                        padding: '1rem',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        backgroundColor: selectedValIds.length > 0 ? '#f0fdf4' : '#f8fafc',
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#1e293b', marginBottom: '0.5rem' }}>
                        {attr.name}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {(attr.values || []).map((val: any) => {
                          const valIdStr = String(val.id);
                          const isChecked = selectedValIds.includes(valIdStr);
                          return (
                            <button
                              key={val.id}
                              type="button"
                              onClick={() => {
                                const nextSelected = isChecked
                                  ? selectedValIds.filter((id) => id !== valIdStr)
                                  : [...selectedValIds, valIdStr];
                                setBulkSelectedValues({ ...bulkSelectedValues, [attrIdStr]: nextSelected });
                              }}
                              style={{
                                padding: '0.3rem 0.6rem',
                                borderRadius: '6px',
                                border: `1px solid ${isChecked ? '#16a34a' : '#cbd5e1'}`,
                                backgroundColor: isChecked ? '#dcfce7' : '#ffffff',
                                color: isChecked ? '#15803d' : '#475569',
                                fontSize: '0.75rem',
                                fontWeight: isChecked ? 700 : 500,
                                cursor: 'pointer',
                              }}
                            >
                              {val.value}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* GENERATED VARIANTS PREVIEW */}
              {generatedVariants.length > 0 && (
                <div style={{ marginTop: '0.5rem' }}>
                  <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.88rem', fontWeight: 700, color: '#334155' }}>
                    Generated Variants Preview ({generatedVariants.length})
                  </h4>
                  <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
                          <th style={{ padding: '0.5rem 0.75rem' }}>Variant Name</th>
                          <th style={{ padding: '0.5rem 0.75rem' }}>SKU Code</th>
                          <th style={{ padding: '0.5rem 0.75rem' }}>Attributes</th>
                          <th style={{ padding: '0.5rem 0.75rem' }}>MRP</th>
                          <th style={{ padding: '0.5rem 0.75rem' }}>Sale Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {generatedVariants.map((gv, idx) => (
                          <tr key={(gv as any).id || (gv as any).variant_id || gv.sku || `gv_${idx}`} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '0.5rem 0.75rem', fontWeight: 600 }}>{gv.name}</td>
                            <td style={{ padding: '0.5rem 0.75rem' }}>
                              <input
                                value={gv.sku}
                                onChange={(e) => {
                                  const next = [...generatedVariants];
                                  next[idx].sku = e.target.value;
                                  setGeneratedVariants(next);
                                }}
                                style={{ ...inputStyle, height: '30px', fontSize: '0.75rem' }}
                              />
                            </td>
                            <td style={{ padding: '0.5rem 0.75rem', color: '#64748b' }}>{gv.attrTexts.join(' | ')}</td>
                            <td style={{ padding: '0.5rem 0.75rem' }}>
                              <input
                                type="number"
                                value={gv.mrp || ''}
                                onChange={(e) => {
                                  const next = [...generatedVariants];
                                  next[idx].mrp = parseFloat(e.target.value) || 0;
                                  setGeneratedVariants(next);
                                }}
                                style={{ ...inputStyle, width: '90px', height: '30px', fontSize: '0.75rem' }}
                              />
                            </td>
                            <td style={{ padding: '0.5rem 0.75rem' }}>
                              <input
                                type="number"
                                value={gv.sale_price || ''}
                                onChange={(e) => {
                                  const next = [...generatedVariants];
                                  next[idx].sale_price = parseFloat(e.target.value) || 0;
                                  setGeneratedVariants(next);
                                }}
                                style={{ ...inputStyle, width: '90px', height: '30px', fontSize: '0.75rem' }}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* SINGLE VARIANT ATTRIBUTES */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {formData.selectedAttrs.length === 0 ? (
                <div style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1', textAlign: 'center', color: '#64748b', fontSize: '0.8rem' }}>
                  No attributes added. Click &quot;+ Add Attribute&quot; to assign custom options like Size, Color, or Material.
                </div>
              ) : (
                formData.selectedAttrs.map((sa, idx) => {
                  const attrObj = attributesList.find((a) => String(a.id) === sa.attributeId);
                  const availableValues = attrObj ? attrObj.values : [];
                  return (
                    <div
                      key={(sa as any).id || sa.attributeId || `attr_${idx}`}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr 40px',
                        gap: '1rem',
                        alignItems: 'flex-end',
                        backgroundColor: '#f8fafc',
                        padding: '0.75rem',
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0',
                      }}
                    >
                      <div style={inlineFieldRowStyle}>
                        <label style={inlineLabelStyle}>Attribute</label>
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
                      </div>

                      <div style={inlineFieldRowStyle}>
                        <label style={inlineLabelStyle}>Option Value</label>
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
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          handleChange({
                            selectedAttrs: formData.selectedAttrs.filter((_, i) => i !== idx),
                          });
                        }}
                        style={{
                          height: '38px',
                          border: '1px solid #fecaca',
                          backgroundColor: '#fef2f2',
                          color: '#dc2626',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        &times;
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* CARD 5: PACKAGING OPTIONS OVERRIDE */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <div>
              <h3 style={cardTitleStyle}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                </svg>
                Packaging Options Override
              </h3>
              <p style={{ margin: '2px 0 0 0', fontSize: '0.75rem', color: '#64748b' }}>
                Overrides parent product packing units if configured
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                handleChange({
                  packings: [
                    ...formData.packings,
                    { name: '', size: 1, is_default: formData.packings.length === 0, remarks: '' },
                  ],
                })
              }
              style={{
                padding: '0.35rem 0.75rem',
                backgroundColor: '#f1f5f9',
                border: '1px solid #cbd5e1',
                borderRadius: '6px',
                fontSize: '0.78rem',
                fontWeight: 700,
                color: '#334155',
                cursor: 'pointer',
              }}
            >
              + Add Packing
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {formData.packings.length === 0 ? (
              <div style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1', textAlign: 'center', color: '#64748b', fontSize: '0.8rem' }}>
                No variant specific packings added. Product level packings will be inherited.
              </div>
            ) : (
              formData.packings.map((pkg, idx) => (
                <div
                  key={(pkg as any).id || pkg.name || `pkg_${idx}`}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '2fr 1fr 2fr 100px 40px',
                    gap: '1rem',
                    alignItems: 'center',
                    backgroundColor: '#f8fafc',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <div>
                    <label style={inlineLabelStyle}>Unit Name</label>
                    <input
                      placeholder="e.g. Box of 10"
                      value={pkg.name}
                      onChange={(e) => {
                        const updated = [...formData.packings];
                        updated[idx].name = e.target.value;
                        handleChange({ packings: updated });
                      }}
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label style={inlineLabelStyle}>Size</label>
                    <input
                      type="number"
                      min="0.0001"
                      step="any"
                      value={pkg.size}
                      onChange={(e) => {
                        const updated = [...formData.packings];
                        updated[idx].size = Number(e.target.value) || 1;
                        handleChange({ packings: updated });
                      }}
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label style={inlineLabelStyle}>Remarks</label>
                    <input
                      placeholder="e.g. Master Carton"
                      value={pkg.remarks}
                      onChange={(e) => {
                        const updated = [...formData.packings];
                        updated[idx].remarks = e.target.value;
                        handleChange({ packings: updated });
                      }}
                      style={inputStyle}
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '16px' }}>
                    <input
                      type="checkbox"
                      checked={pkg.is_default}
                      onChange={(e) => {
                        const updated = formData.packings.map((p, i) => ({
                          ...p,
                          is_default: i === idx ? e.target.checked : false,
                        }));
                        handleChange({ packings: updated });
                      }}
                      style={checkboxInputStyle}
                    />
                    <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#334155' }}>Default</label>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      handleChange({
                        packings: formData.packings.filter((_, i) => i !== idx),
                      });
                    }}
                    style={{
                      height: '38px',
                      border: '1px solid #fecaca',
                      backgroundColor: '#fef2f2',
                      color: '#dc2626',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginTop: '16px',
                    }}
                  >
                    &times;
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* CARD 6: MEDIA & IMAGES */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <h3 style={cardTitleStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              Variant Media & Gallery
            </h3>
          </div>

          <ImageUpload
            folder="variant-images"
            label="Variant Media"
            value={formData.imagePaths}
            onChange={(urls) => handleChange({ imagePaths: urls })}
            multiple
            maxFiles={5}
          />
        </div>

        {/* CARD 7: EXTERNAL IDENTIFIERS & METADATA */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <h3 style={cardTitleStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
              </svg>
              External Integrations & Metadata
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>External ID</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  placeholder="e.g. EXT-98745"
                  value={formData.externalId}
                  onChange={(e) => handleChange({ externalId: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>External Source</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  placeholder="e.g. Shopify, WooCommerce, MaxxERP"
                  value={formData.externalSource}
                  onChange={(e) => handleChange({ externalSource: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Video URL</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  placeholder="https://example.com/video.mp4"
                  value={formData.videoUrl}
                  onChange={(e) => handleChange({ videoUrl: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM STICKY SUBMIT BUTTON ROW */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '1rem',
            padding: '1rem 0',
          }}
        >
          <Button variant="ghost" onClick={handleCancel} disabled={loading}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmit}
            disabled={loading}
            style={{
              backgroundColor: '#2563eb',
              color: '#ffffff',
              padding: '0.6rem 1.5rem',
            }}
          >
            {loading ? 'Saving...' : isBulkMode ? 'Generate Variants' : isEdit ? 'Update Variant' : 'Save Variant'}
          </Button>
        </div>
      </form>
    </div>
  );
};
