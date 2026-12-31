import React from 'react';
import { Button, Select, DraftBanner } from '@geeksman/core-ui';
import { SupplierProductFormProps } from './SupplierProductForm';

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
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: '1rem', color: '#64748b' }}>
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

        {/* Attribute Variant Generator Drawer */}
        {hasVariants && (
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '1.5rem',
          }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem', marginBottom: '1.25rem', color: '#1e293b', textAlign: 'left' }}>
              Product Variants Generator
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-end', flexWrap: 'wrap', backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '8px' }}>
                <div style={{ flex: '1 1 250px', display: 'flex', flexDirection: 'column', gap: '0.3rem', textAlign: 'left' }}>
                  <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#6b21a8' }}>Configure Option Attribute</label>
                  <Select
                    value=""
                    onChange={(val) => {
                      const v = String(val);
                      if (v && !activeAttributeIds.includes(v)) {
                        setActiveAttributeIds(prev => [...prev, v]);
                      }
                    }}
                    placeholder="-- Choose Attribute --"
                    options={localAttributesList
                      .filter(attr => !activeAttributeIds.includes(String(attr.id)))
                      .map(attr => ({
                        value: String(attr.id),
                        label: attr.name
                      }))}
                  />
                </div>

                {showAddAttributeInline ? (
                  <div style={{ 
                    padding: '0.75rem', 
                    backgroundColor: '#ffffff', 
                    border: '1.5px dashed #8b5cf6', 
                    borderRadius: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem',
                    flex: '2 1 300px'
                  }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#6b21a8', textAlign: 'left' }}>New Custom Attribute</div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input
                        type="text"
                        placeholder="Attribute name"
                        value={inlineAttrName}
                        onChange={(e) => setInlineAttrName(e.target.value)}
                        style={{ ...inputStyle, padding: '0.35rem 0.5rem', fontSize: '0.8rem', borderRadius: '6px', maxWidth: 'none', height: '32px', boxSizing: 'border-box' }}
                      />
                      <input
                        type="text"
                        placeholder="Values (comma-separated)"
                        value={inlineAttrValues}
                        onChange={(e) => setInlineAttrValues(e.target.value)}
                        style={{ ...inputStyle, padding: '0.35rem 0.5rem', fontSize: '0.8rem', borderRadius: '6px', maxWidth: 'none', height: '32px', boxSizing: 'border-box' }}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      <Button type="button" variant="secondary" onClick={() => setShowAddAttributeInline(false)} style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}>Cancel</Button>
                      <Button type="button" variant="primary" onClick={handleAddAttributeInline} style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem', backgroundColor: '#8b5cf6' }}>Create</Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setShowAddAttributeInline(true)}
                    style={{
                      borderColor: '#8b5cf6',
                      color: '#8b5cf6',
                      height: '36px',
                      padding: '0.35rem 1rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontWeight: 600,
                      fontSize: '0.78rem'
                    }}
                  >
                    + Add Custom Option
                  </Button>
                )}
              </div>

              {activeAttributeIds.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: '1rem', textAlign: 'left' }}>
                  {localAttributesList
                    .filter(attr => activeAttributeIds.includes(String(attr.id)))
                    .map(attr => {
                      const selectedVals = bulkSelectedValues[String(attr.id)] || [];
                      return (
                        <div key={attr.id} style={{ padding: '0.75rem', backgroundColor: '#ffffff', border: '1px solid #f3e8ff', borderRadius: '8px', flex: '1 1 calc(33.333% - 1rem)', minWidth: '240px', boxSizing: 'border-box' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#4b5563' }}>{attr.name}</div>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveAttributeIds(prev => prev.filter(id => id !== String(attr.id)));
                                setBulkSelectedValues(prev => {
                                  const updated = { ...prev };
                                  delete updated[String(attr.id)];
                                  return updated;
                                });
                              }}
                              style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', fontSize: '1rem', fontWeight: 'bold' }}
                            >
                              &times;
                            </button>
                          </div>
                          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                            {attr.values.map((v: any) => {
                              const isSelected = selectedVals.includes(String(v.id));
                              return (
                                <span
                                  key={v.id}
                                  onClick={() => {
                                    setBulkSelectedValues(prev => {
                                      const current = prev[String(attr.id)] || [];
                                      const updated = current.includes(String(v.id))
                                        ? current.filter(x => x !== String(v.id))
                                        : [...current, String(v.id)];
                                      return { ...prev, [String(attr.id)]: updated };
                                    });
                                  }}
                                  style={{
                                    padding: '0.2rem 0.5rem',
                                    borderRadius: '6px',
                                    fontSize: '0.75rem',
                                    fontWeight: 500,
                                    cursor: 'pointer',
                                    backgroundColor: isSelected ? '#8b5cf6' : '#f3f4f6',
                                    color: isSelected ? '#ffffff' : '#4b5563',
                                    border: `1px solid ${isSelected ? '#8b5cf6' : '#e5e7eb'}`
                                  }}
                                >
                                  {v.value}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Variants List Section */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          padding: '1.5rem',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0, color: '#1e293b' }}>
              Product SKUs & Pricing
            </h3>
            {!hasVariants && (
              <Button type="button" variant="secondary" onClick={handleAddVariant} style={{ height: '32px', fontSize: '0.78rem' }}>
                + Add Custom SKU
              </Button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {variants.map((v, idx) => (
              <div key={v.id || v.sku_code || `sku_${idx}`} style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                backgroundColor: '#f8fafc',
                padding: '1rem',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                position: 'relative'
              }}>
                {variants.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveVariant(idx)}
                    style={{ position: 'absolute', top: '10px', right: '10px', border: 'none', background: 'none', color: '#ef4444', fontWeight: 'bold', cursor: 'pointer', fontSize: '1rem' }}
                  >
                    &times;
                  </button>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '1rem' }}>
                  <div style={inlineFieldRowStyle}>
                    <label style={inlineLabelStyle}>Variant Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 500ml Bottle"
                      value={v.name}
                      onChange={(e) => handleVariantChange(idx, 'name', e.target.value)}
                      style={inputStyle}
                    />
                  </div>

                  <div style={inlineFieldRowStyle}>
                    <label style={inlineLabelStyle}>SKU Code</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. SKU-123"
                      value={v.sku_code}
                      onChange={(e) => handleVariantChange(idx, 'sku_code', e.target.value)}
                      style={inputStyle}
                    />
                  </div>

                  <div style={inlineFieldRowStyle}>
                    <label style={inlineLabelStyle}>Unit Price (INR)</label>
                    <input
                      type="number"
                      required
                      placeholder="Price"
                      value={v.price || ''}
                      onChange={(e) => handleVariantChange(idx, 'price', parseFloat(e.target.value) || 0)}
                      style={inputStyle}
                    />
                  </div>

                  <div style={inlineFieldRowStyle}>
                    <label style={inlineLabelStyle}>Min Order Qty</label>
                    <input
                      type="number"
                      required
                      placeholder="Min order"
                      value={v.min_order_qty || ''}
                      onChange={(e) => handleVariantChange(idx, 'min_order_qty', parseInt(e.target.value) || 1)}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={inlineFieldRowStyle}>
                  <label style={inlineLabelStyle}>Packings Config (JSON)</label>
                  <input
                    type="text"
                    placeholder='e.g. [{"size": "Box", "qty": 12}]'
                    value={v.packings}
                    onChange={(e) => handleVariantChange(idx, 'packings', e.target.value)}
                    style={{ ...inputStyle, maxWidth: 'none' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
