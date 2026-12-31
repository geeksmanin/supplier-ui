import React from 'react';
import { Button, Select, DraftBanner } from '@geeksman/core-ui';
import { SupplierProductFormProps } from './SupplierProductForm';

export function SupplierProductFormMobile({
  isEdit,
  loading,
  submitting,
  name,
  setName,
  description,
  setDescription,
  brandName,
  setBrandName,
  category,
  setCategory,
  isActive,
  setIsActive,
  selectedVendor,
  setSelectedVendor,
  suppliers,
  variants,
  brandsList,
  categoriesList,
  localAttributesList,
  activeAttributeIds,
  setActiveAttributeIds,
  bulkSelectedValues,
  setBulkSelectedValues,
  hasVariants,
  setHasVariants,
  showAddAttributeInline,
  setShowAddAttributeInline,
  inlineAttrName,
  setInlineAttrName,
  inlineAttrValues,
  setInlineAttrValues,
  handleAddVariant,
  handleRemoveVariant,
  handleVariantChange,
  handleSubmit,
  handleCancel,
  handleAddAttributeInline,
  hasDraft,
  draftTime,
  handleRestoreDraft,
  handleDismissDraft,
  handleClearForm,
}: SupplierProductFormProps) {

  const inputStyle: React.CSSProperties = {
    padding: '0.4rem 0.6rem',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    fontSize: '0.85rem',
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
    fontSize: '0.78rem',
    fontWeight: 700,
    color: '#475569',
    textAlign: 'left',
  };

  const inlineInputWrapperStyle: React.CSSProperties = {
    width: '100%',
  };

  const checkboxFieldRowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    height: '38px',
  };

  const checkboxInputStyle: React.CSSProperties = {
    width: '14px',
    height: '14px',
    cursor: 'pointer',
  };

  const checkboxLabelStyle: React.CSSProperties = {
    fontSize: '0.78rem',
    fontWeight: 600,
    color: '#334155',
    cursor: 'pointer',
    userSelect: 'none',
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: '0.9rem', color: '#64748b' }}>
        Loading product details...
      </div>
    );
  }

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: 'Inter, system-ui, sans-serif',
      backgroundColor: '#f8fafc',
      overflow: 'hidden'
    }}>
      
      {/* Mobile Top Header */}
      <div style={{
        backgroundColor: '#ffffff',
        zIndex: 50,
        padding: '0.6rem 1rem',
        borderBottom: '1px solid #e2e8f0',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        flexShrink: 0
      }}>
        <div style={{ fontSize: '0.7rem', color: '#6b7280' }}>
          Procurement / Supplier Products / <span style={{ fontWeight: 600, color: '#111827' }}>{isEdit ? 'Edit' : 'New'}</span>
        </div>
        <h2 style={{ fontSize: '1rem', fontWeight: 800, margin: '0.1rem 0 0 0', color: '#0f172a' }}>
          {isEdit ? 'Edit Supplier Product' : 'Create Supplier Product'}
        </h2>
      </div>

      {/* Scrollable form content container */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '1rem 1rem 5rem 1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem'
      }}>

        {/* Draft restore banner */}
        {hasDraft && !isEdit && (
          <DraftBanner
            draftTime={draftTime}
            onRestore={handleRestoreDraft}
            onDiscard={handleDismissDraft}
          />
        )}
        
        {/* Section 1: General Info */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '10px',
          border: '1px solid #e2e8f0',
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}>
          <h3 style={{ fontSize: '0.85rem', fontWeight: 700, margin: 0, borderBottom: '1px solid #f1f5f9', paddingBottom: '0.4rem', color: '#1e293b', textAlign: 'left' }}>
            Supplier & Product Details
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Supplier *</label>
              <div style={inlineInputWrapperStyle}>
                <Select
                  options={suppliers}
                  value={selectedVendor}
                  onChange={(val) => setSelectedVendor(Array.isArray(val) ? val[0] : val)}
                  placeholder="Select Supplier"
                />
              </div>
            </div>

            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Product Name *</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  type="text"
                  required
                  placeholder="e.g. Paracetamol 500mg"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Description</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  placeholder="Enter description..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Brand Name</label>
              <div style={inlineInputWrapperStyle}>
                <Select
                  value={brandsList.find(b => b.name === brandName)?.id || ''}
                  onChange={(val) => {
                    const matched = brandsList.find(b => String(b.id) === String(val));
                    setBrandName(matched ? matched.name : String(val));
                  }}
                  placeholder="Select Brand"
                  options={[
                    { value: '', label: 'None (Generic)' },
                    ...brandsList.map(b => ({ value: String(b.id), label: b.name }))
                  ]}
                />
              </div>
            </div>

            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Category</label>
              <div style={inlineInputWrapperStyle}>
                <Select
                  value={categoriesList.find(c => c.name === category)?.id || ''}
                  onChange={(val) => {
                    const matched = categoriesList.find(c => String(c.id) === String(val));
                    setCategory(matched ? matched.name : String(val));
                  }}
                  placeholder="Select Category"
                  options={[
                    { value: '', label: 'None' },
                    ...categoriesList.map(c => ({ value: String(c.id), label: c.name }))
                  ]}
                />
              </div>
            </div>

            <div style={checkboxFieldRowStyle}>
              <input
                type="checkbox"
                id="is_active_mb"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                style={checkboxInputStyle}
              />
              <label htmlFor="is_active_mb" style={checkboxLabelStyle}>Active in Procurement Catalogs</label>
            </div>
          </div>
        </div>

        {/* Variants List Section */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '10px',
          border: '1px solid #e2e8f0',
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '0.85rem', fontWeight: 700, margin: 0 }}>Product SKUs</h3>
            <Button type="button" variant="secondary" onClick={handleAddVariant} style={{ height: '28px', fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}>
              + Add
            </Button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {variants.map((v, idx) => (
              <div key={v.id || v.sku_code || `sku_${idx}`} style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                backgroundColor: '#f8fafc',
                padding: '0.75rem',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569' }}>SKU #{idx + 1}</span>
                  {variants.length > 1 && (
                    <span style={{ color: '#ef4444', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }} onClick={() => handleRemoveVariant(idx)}>
                      Remove
                    </span>
                  )}
                </div>

                <input
                  type="text"
                  required
                  placeholder="SKU Name"
                  value={v.name}
                  onChange={(e) => handleVariantChange(idx, 'name', e.target.value)}
                  style={{ ...inputStyle, height: '32px' }}
                />

                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <input
                    type="text"
                    required
                    placeholder="SKU Code"
                    value={v.sku_code}
                    onChange={(e) => handleVariantChange(idx, 'sku_code', e.target.value)}
                    style={{ ...inputStyle, height: '32px', flex: 2 }}
                  />
                  <input
                    type="number"
                    required
                    placeholder="Price"
                    value={v.price || ''}
                    onChange={(e) => handleVariantChange(idx, 'price', parseFloat(e.target.value) || 0)}
                    style={{ ...inputStyle, height: '32px', flex: 1 }}
                  />
                </div>

                <input
                  type="text"
                  placeholder='Packings (e.g. [{"size":"Box","qty":12}])'
                  value={v.packings}
                  onChange={(e) => handleVariantChange(idx, 'packings', e.target.value)}
                  style={{ ...inputStyle, height: '32px' }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sticky bottom actions */}
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#ffffff',
        borderTop: '1px solid #e2e8f0',
        padding: '0.75rem 1rem',
        display: 'flex',
        gap: '0.5rem',
        alignItems: 'center',
        zIndex: 100,
        boxShadow: '0 -4px 6px -1px rgba(0, 0, 0, 0.05)',
      }}>
        {!isEdit && (
          <button
            type="button"
            onClick={handleClearForm}
            style={{
              background: 'none',
              border: 'none',
              color: '#ef4444',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
              padding: '0.25rem 0.5rem',
              flexShrink: 0,
            }}
          >
            Clear
          </button>
        )}
        <Button variant="secondary" onClick={handleCancel} style={{ flex: 1, height: '40px' }}>Cancel</Button>
        <Button variant="primary" onClick={handleSubmit} disabled={submitting} style={{ flex: 2, height: '40px' }}>
          {submitting ? 'Saving...' : 'Save Product'}
        </Button>
      </div>
    </div>
  );
}
