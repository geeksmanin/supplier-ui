import React from 'react';
import { Button, Select, DraftBanner, Loader } from '@geeksman/core-ui';
import { SupplierProductFormProps } from './SupplierProductForm';
import { SupplierProductFormVariantsSectionDesktop } from './SupplierProductFormVariantsSection.desktop';

export function SupplierProductFormDesktop({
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
    padding: '0.5rem 0.75rem',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    fontSize: '0.875rem',
    outline: 'none',
    width: '100%',
    maxWidth: '480px',
    boxSizing: 'border-box',
    height: '40px',
    transition: 'all 0.15s ease',
    backgroundColor: '#ffffff',
  };

  const inlineFieldRowStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '6px',
    width: '100%',
    maxWidth: '480px',
  };

  const inlineLabelStyle: React.CSSProperties = {
    fontSize: '0.8rem',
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

  if (loading) {
    return <Loader fullscreen message="Loading product details..." />;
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
      
      {/* Fixed top action bar */}
      <div style={{
        backgroundColor: '#ffffff',
        zIndex: 50,
        padding: '0.75rem 1.5rem',
        borderBottom: '1px solid #e2e8f0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)',
        flexShrink: 0
      }}>
        <div>
          <div style={{ fontSize: '0.75rem', color: '#6b7280', display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
            <span style={{ cursor: 'pointer' }} onClick={handleCancel}>Procurement</span>
            <span>/</span>
            <span style={{ cursor: 'pointer' }} onClick={handleCancel}>Supplier Products</span>
            <span>/</span>
            <span style={{ fontWeight: 600, color: '#111827' }}>{isEdit ? 'Edit' : 'New'}</span>
          </div>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0.15rem 0 0 0', color: '#0f172a' }}>
            {isEdit ? 'Edit Supplier Product' : 'Create Supplier Product'}
          </h2>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button variant="secondary" onClick={handleCancel} style={{ padding: '0.35rem 1rem', fontSize: '0.8rem' }}>Cancel</Button>
          {!isEdit && (
            <Button
              type="button"
              variant="ghost"
              onClick={handleClearForm}
              style={{
                padding: '0.35rem 1rem',
                fontSize: '0.8rem',
                color: '#ef4444',
                border: '1px solid #fca5a5',
                borderRadius: '8px',
              }}
            >
              Clear Form
            </Button>
          )}
          <Button variant="primary" onClick={handleSubmit} disabled={submitting} style={{ padding: '0.35rem 1rem', fontSize: '0.8rem' }}>
            {submitting ? 'Saving...' : 'Save Product'}
          </Button>
        </div>
      </div>

      {/* Scrollable form content container */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem'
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
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          padding: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
        }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0, borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem', color: '#1e293b', textAlign: 'left' }}>
            Supplier & Product Details
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {/* Vendor Selection */}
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

            {/* Product Name */}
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

            {/* Description */}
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

            {/* Brand Dropdown (dynamic master data) */}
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

            {/* Category Dropdown (dynamic master data) */}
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

            {/* Status Checkbox */}
            <div style={checkboxFieldRowStyle}>
              <input
                type="checkbox"
                id="is_active"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                style={checkboxInputStyle}
              />
              <label htmlFor="is_active" style={checkboxLabelStyle}>Active in Procurement Catalogs</label>
            </div>

            {/* Multiple Variants Toggle */}
            <div style={checkboxFieldRowStyle}>
              <input
                type="checkbox"
                id="hasVariants"
                checked={hasVariants}
                onChange={(e) => setHasVariants(e.target.checked)}
                style={checkboxInputStyle}
              />
              <label htmlFor="hasVariants" style={checkboxLabelStyle}>Multiple Variants (Generated from Attributes)</label>
            </div>
          </div>
        </div>

        <SupplierProductFormVariantsSectionDesktop
          hasVariants={hasVariants}
          localAttributesList={localAttributesList}
          activeAttributeIds={activeAttributeIds}
          setActiveAttributeIds={setActiveAttributeIds}
          bulkSelectedValues={bulkSelectedValues}
          setBulkSelectedValues={setBulkSelectedValues}
          showAddAttributeInline={showAddAttributeInline}
          setShowAddAttributeInline={setShowAddAttributeInline}
          inlineAttrName={inlineAttrName}
          setInlineAttrName={setInlineAttrName}
          inlineAttrValues={inlineAttrValues}
          setInlineAttrValues={setInlineAttrValues}
          handleAddAttributeInline={handleAddAttributeInline}
          variants={variants}
          handleAddVariant={handleAddVariant}
          handleRemoveVariant={handleRemoveVariant}
          handleVariantChange={handleVariantChange}
          inputStyle={inputStyle}
          inlineFieldRowStyle={inlineFieldRowStyle}
          inlineLabelStyle={inlineLabelStyle}
        />
      </div>
    </div>
  );
}
