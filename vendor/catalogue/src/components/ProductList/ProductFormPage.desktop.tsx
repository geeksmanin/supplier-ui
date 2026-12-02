import React from 'react';
import { Button, Select, ImageUpload, DraftBanner } from '@geeksman/core-ui';

import { Variant, MetadataItem, ProductFormPageProps } from './ProductFormPage';
import { VariantSubscriptionRulesEditor } from './VariantSubscriptionRulesEditor';

export const ProductFormPageDesktop: React.FC<ProductFormPageProps> = ({
  isEdit,
  loading,
  formData,
  brandsList,
  categoriesList,
  groupsList,
  localAttributesList,
  activeAttributeIds,
  generatedVariants,
  hsnList,
  hasVariants,
  expandedVariantIdx,
  showAddAttributeInline,
  inlineAttrName,
  inlineAttrValues,
  setInlineAttrName,
  setInlineAttrValues,
  setShowAddAttributeInline,
  setHasVariants,
  setActiveAttributeIds,
  setBulkSelectedValues,
  bulkSelectedValues,
  setGeneratedVariants,
  setExpandedVariantIdx,
  handleChange,
  handleCancel,
  handleSubmit,
  handleAddAttributeInline,
  handleGenerateAndAddCombinations,
  handleClearAttributeSelections,
  handleClearAllVariants,
  pendingCombinationCount,
  hasDraft,
  draftTime,
  handleRestoreDraft,
  handleDismissDraft,
  onAddBrandClick,
  onAddCategoryClick,
  onAddGroupClick,
  onAddHsnClick,
}) => {
  const selectStyle: React.CSSProperties = {
    height: '32px',
    fontSize: '0.8rem',
    width: '100%',
  };

  const inputStyle: React.CSSProperties = {
    padding: '0.25rem 0.5rem',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    fontSize: '0.8rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
    height: '32px',
    transition: 'all 0.15s ease',
    backgroundColor: '#ffffff',
  };

  const inlineFieldRowStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '2px',
    width: '100%',
  };

  const inlineLabelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.72rem',
    fontWeight: 600,
    color: '#475569',
    marginBottom: '0.12rem',
  };

  const inlineInputWrapperStyle: React.CSSProperties = {
    width: '100%',
  };

  const checkboxFieldRowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    height: '32px',
  };

  const checkboxInputStyle: React.CSSProperties = {
    width: '14px',
    height: '14px',
    cursor: 'pointer',
    accentColor: '#3b82f6',
  };

  const checkboxLabelStyle: React.CSSProperties = {
    fontSize: '0.78rem',
    fontWeight: 600,
    color: '#334155',
    cursor: 'pointer',
    userSelect: 'none',
  };

  // Variant table input helper
  const cellInput = (style?: React.CSSProperties) => ({
    padding: '0.25rem 0.45rem',
    border: '1px solid #d1d5db',
    borderRadius: '5px',
    fontSize: '0.76rem',
    boxSizing: 'border-box' as const,
    outline: 'none',
    height: '30px',
    width: '100%',
    ...style,
  });

  const textareaStyle: React.CSSProperties = {
    padding: '0.25rem 0.5rem',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    fontSize: '0.8rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
    resize: 'none',
    minHeight: '32px',
    height: '32px',
    fontFamily: 'inherit',
    backgroundColor: '#ffffff',
    transition: 'border-color 0.15s ease',
  };

  if (loading) {
    return (
      <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', width: '100%', padding: '0.875rem 1.25rem', boxSizing: 'border-box' }}>
        <style>{`
          @keyframes pfp-shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
          }
          .pfp-skeleton-shimmer {
            background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
            background-size: 200% 100%;
            animation: pfp-shimmer 1.5s infinite;
            border-radius: 6px;
          }
        `}</style>
        {/* Top bar skeleton */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div className="pfp-skeleton-shimmer" style={{ width: '32px', height: '32px' }} />
            <div>
              <div className="pfp-skeleton-shimmer" style={{ width: '180px', height: '22px', marginBottom: '6px' }} />
              <div className="pfp-skeleton-shimmer" style={{ width: '280px', height: '14px' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <div className="pfp-skeleton-shimmer" style={{ width: '70px', height: '30px' }} />
            <div className="pfp-skeleton-shimmer" style={{ width: '100px', height: '30px' }} />
          </div>
        </div>
        {/* Form cards skeleton */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div className="pfp-skeleton-shimmer" style={{ width: '140px', height: '16px' }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
              <div className="pfp-skeleton-shimmer" style={{ height: '32px' }} />
              <div className="pfp-skeleton-shimmer" style={{ height: '32px' }} />
              <div className="pfp-skeleton-shimmer" style={{ height: '32px' }} />
              <div className="pfp-skeleton-shimmer" style={{ height: '32px' }} />
            </div>
          </div>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div className="pfp-skeleton-shimmer" style={{ width: '120px', height: '16px' }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
              <div className="pfp-skeleton-shimmer" style={{ height: '32px' }} />
              <div className="pfp-skeleton-shimmer" style={{ height: '32px' }} />
              <div className="pfp-skeleton-shimmer" style={{ height: '32px' }} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 1fr) minmax(350px, 2fr)', gap: '0.75rem' }}>
            <div style={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div className="pfp-skeleton-shimmer" style={{ width: '150px', height: '16px' }} />
              <div className="pfp-skeleton-shimmer" style={{ width: '120px', height: '18px' }} />
              <div className="pfp-skeleton-shimmer" style={{ width: '120px', height: '18px' }} />
              <div className="pfp-skeleton-shimmer" style={{ width: '120px', height: '18px' }} />
            </div>
            <div style={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="pfp-skeleton-shimmer" style={{ width: '180px', height: '16px' }} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
                <div className="pfp-skeleton-shimmer" style={{ height: '32px' }} />
                <div className="pfp-skeleton-shimmer" style={{ height: '32px' }} />
                <div className="pfp-skeleton-shimmer" style={{ height: '32px' }} />
                <div className="pfp-skeleton-shimmer" style={{ height: '32px' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', width: '100%' }}>
      <form onSubmit={handleSubmit} style={{ padding: '0.875rem 1.25rem', width: '100%', boxSizing: 'border-box' }}>

        {/* ── Top Action Header Bar ── */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '0.875rem',
          paddingBottom: '0.625rem',
          borderBottom: '1px solid #e2e8f0',
          gap: '1rem',
          flexWrap: 'wrap'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <button
              type="button"
              onClick={handleCancel}
              style={{
                background: '#ffffff',
                border: '1px solid #cbd5e1',
                borderRadius: '6px',
                padding: '0.35rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                color: '#475569',
                boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
              }}
              title="Back to Products List (Esc)"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
            </button>
            <div>
              <h1 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                {isEdit ? 'Edit Product' : 'Create Product'}
              </h1>
              <p style={{ fontSize: '0.72rem', color: '#64748b', margin: '1px 0 0' }}>
                {isEdit
                  ? `Update product details and SKUs for ${formData.name}`
                  : 'Create a new product record with optional variants and configurations'}
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexShrink: 0 }}>
            <Button type="button" variant="secondary" onClick={handleCancel} style={{ padding: '0.3rem 0.8rem', fontSize: '0.76rem', whiteSpace: 'nowrap', flexShrink: 0, height: '30px' }}>Cancel</Button>
            <Button type="submit" variant="primary" style={{ padding: '0.3rem 1rem', fontSize: '0.76rem', whiteSpace: 'nowrap', flexShrink: 0, fontWeight: 600, height: '30px' }}>Save Product</Button>
          </div>
        </div>

        {/* Draft Banner */}
        {hasDraft && !isEdit && (
          <DraftBanner
            draftTime={draftTime}
            onRestore={handleRestoreDraft}
            onDiscard={handleDismissDraft}
          />
        )}

        {/* Main Form Fields Layout */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>

          {/* ── Section 1: General Information ── */}
          <div style={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '0.75rem 1.125rem', display: 'flex', flexDirection: 'column', gap: '0.625rem', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
            <h3 style={{ fontSize: '0.8rem', fontWeight: 700, margin: 0, borderBottom: '1px solid #f1f5f9', paddingBottom: '0.35rem', color: '#1e293b' }}>
              General Information
            </h3>

            {/* 6-Column Balanced Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr 1fr 1fr 1.6fr 0.85fr', gap: '0.5rem 0.65rem' }}>
              {/* Product Name */}
              <div style={inlineFieldRowStyle}>
                <label style={inlineLabelStyle}>Product Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acme Widget"
                  value={formData.name}
                  onChange={(e) => handleChange({ name: e.target.value })}
                  style={inputStyle}
                />
              </div>

              {/* Product Type */}
              <div style={inlineFieldRowStyle}>
                <label style={inlineLabelStyle}>Product Type *</label>
                <Select
                  style={selectStyle}
                  value={formData.product_type}
                  onChange={(val) => {
                    const newType = String(val);
                    handleChange({ 
                      product_type: newType,
                      is_refillable: newType === 'refillable',
                      is_returnable_container: newType === 'container',
                    });
                  }}
                  placeholder="Product Type"
                  options={[
                    { value: 'product', label: 'Standard Product' },
                    { value: 'refillable', label: 'Refillable Gas / Liquid' },
                    { value: 'container', label: 'Returnable Container (Cylinder / Jar)' },
                    { value: 'subscription', label: 'Subscription' },
                    { value: 'service', label: 'Service' },
                    { value: 'addon', label: 'Addon Product' },
                  ]}
                />
              </div>

              {/* Brand */}
              <div style={inlineFieldRowStyle}>
                <label style={inlineLabelStyle}>Brand</label>
                <Select
                  style={selectStyle}
                  value={formData.brand_id}
                  onChange={(val) => handleChange({ brand_id: String(val) })}
                  placeholder="Select Brand"
                  options={[
                    { value: '', label: 'None (Generic)' },
                    ...brandsList.map(b => ({ value: String(b.id), label: b.name }))
                  ]}
                  onCreateOption={onAddBrandClick}
                  createOptionText="Add New Brand"
                  async={{
                    url: '/catalogue/brands',
                    params: { limit: 50 },
                    transform: (res: any) => [
                      { value: '', label: 'None (Generic)' },
                      ...(res?.data || []).map((b: any) => ({ value: String(b.id), label: b.name }))
                    ]
                  }}
                />
              </div>

              {/* Unit / UOM */}
              <div style={inlineFieldRowStyle}>
                <label style={inlineLabelStyle}>Unit / UOM</label>
                <input
                  type="text"
                  placeholder="e.g. Nos, Kg, Box"
                  value={formData.unit}
                  onChange={(e) => handleChange({ unit: e.target.value })}
                  style={inputStyle}
                />
              </div>

              {/* Col 5: Description (Spanning Row 1 & Row 2) */}
              <div style={{ ...inlineFieldRowStyle, gridRow: 'span 2', display: 'flex', flexDirection: 'column', height: '100%', alignSelf: 'stretch' }}>
                <label style={inlineLabelStyle}>Description</label>
                <textarea
                  placeholder="Enter product description..."
                  value={formData.description}
                  onChange={(e) => handleChange({ description: e.target.value })}
                  rows={3}
                  style={{
                    ...textareaStyle,
                    height: '84px',
                    minHeight: '84px',
                  }}
                />
              </div>

              {/* Col 6: Product Media (Spanning Row 1 & Row 2) */}
              <div style={{ ...inlineFieldRowStyle, gridRow: 'span 2', display: 'flex', flexDirection: 'column', height: '100%', alignSelf: 'stretch' }}>
                <label style={inlineLabelStyle}>Product Media</label>
                <div style={{ flex: 1, display: 'flex', alignItems: 'flex-start', minHeight: '84px' }}>
                  <ImageUpload
                    folder="product-images"
                    label="Add Media"
                    value={formData.image_paths || []}
                    onChange={(urls) => handleChange({ image_paths: urls })}
                    multiple
                    maxFiles={5}
                  />
                </div>
              </div>

              {/* Category */}
              <div style={inlineFieldRowStyle}>
                <label style={inlineLabelStyle}>Category</label>
                <Select
                  style={selectStyle}
                  value={formData.category_id}
                  onChange={(val) => handleChange({ category_id: String(val) })}
                  placeholder="Select Category"
                  options={[
                    { value: '', label: 'None' },
                    ...categoriesList.map(c => ({ value: String(c.id), label: c.name }))
                  ]}
                  onCreateOption={onAddCategoryClick}
                  createOptionText="Add New Category"
                  async={{
                    url: '/catalogue/categories',
                    params: { limit: 50 },
                    transform: (res: any) => [
                      { value: '', label: 'None' },
                      ...(res?.data || []).map((c: any) => ({ value: String(c.id), label: c.name }))
                    ]
                  }}
                />
              </div>

              {/* Group */}
              <div style={inlineFieldRowStyle}>
                <label style={inlineLabelStyle}>Group</label>
                <Select
                  style={selectStyle}
                  value={formData.group_id}
                  onChange={(val) => handleChange({ group_id: String(val) })}
                  placeholder="Select Group"
                  options={[
                    { value: '', label: 'None' },
                    ...groupsList.map(g => ({ value: String(g.id), label: g.name }))
                  ]}
                  onCreateOption={onAddGroupClick}
                  createOptionText="Add New Group"
                  async={{
                    url: '/catalogue/groups',
                    params: { limit: 50 },
                    transform: (res: any) => [
                      { value: '', label: 'None' },
                      ...(res?.data || []).map((g: any) => ({ value: String(g.id), label: g.name }))
                    ]
                  }}
                />
              </div>

              {/* HSN Code */}
              <div style={inlineFieldRowStyle}>
                <label style={inlineLabelStyle}>HSN Code</label>
                <Select
                  style={selectStyle}
                  dropdownStyle={{ zIndex: 99999, minWidth: '400px', maxWidth: '520px' }}
                  value={formData.hsn || formData.hsn_id || ''}
                  onChange={(val) => {
                    const code = String(val || '');
                    handleChange({ hsn_id: code, hsn: code });
                  }}
                  placeholder="Search HSN code (e.g. 3923, 8517) or keyword..."
                  onCreateOption={onAddHsnClick}
                  createOptionText="Add Custom HSN Master"
                  options={[
                    { value: '', label: 'None' },
                    ...(formData.hsn ? [{ value: formData.hsn, label: formData.hsn }] : [])
                  ]}
                  async={{
                    url: '/catalogue/hsn-reference/search',
                    searchParam: 'q',
                    params: { limit: 50 },
                    debounceMs: 250,
                    minSearchLength: 0,
                    transform: (res: any) => {
                      const records = res?.data?.records || [];
                      return [
                        { value: '', label: 'None' },
                        ...records.map((h: any) => ({
                          value: String(h.hsn),
                          label: `${h.hsn} - ${h.description?.length > 40 ? h.description.slice(0, 40) + '...' : h.description} (${h.igst}% GST)`,
                          meta: h,
                        }))
                      ];
                    }
                  }}
                />
              </div>

              {/* Tags */}
              <div style={inlineFieldRowStyle}>
                <label style={inlineLabelStyle}>Tags</label>
                <input
                  type="text"
                  placeholder="e.g. new, seasonal"
                  value={formData.tags}
                  onChange={(e) => handleChange({ tags: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>
          </div>

          {/* ── Refillable Container Configuration (Only when Refillable Product Type selected) ── */}
          {(formData.product_type === 'refillable' || formData.is_refillable) && (
            <div style={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #93c5fd', padding: '0.875rem 1.125rem', background: 'linear-gradient(to right, #ffffff, #eff6ff)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '0.625rem', borderBottom: '1px solid #dbeafe', paddingBottom: '0.35rem' }}>
                <span style={{ fontSize: '0.95rem' }}>🔄</span>
                <div>
                  <h3 style={{ fontSize: '0.8rem', fontWeight: 700, margin: 0, color: '#1e40af' }}>
                    Refillable Gas &amp; Container Configuration
                  </h3>
                  <p style={{ margin: '1px 0 0', fontSize: '0.7rem', color: '#64748b' }}>
                    Bind this billable gas/liquid to its physical returnable packaging container and set standard capacity.
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.625rem 0.75rem' }}>
                <div style={inlineFieldRowStyle}>
                  <label style={inlineLabelStyle}>Default Packaging Container (Cylinder / Jar) *</label>
                  <Select
                    style={selectStyle}
                    value={formData.default_container_variant_id || formData.default_container_product_id}
                    onChange={(val) => {
                      const selectedVal = String(val);
                      handleChange({
                        default_container_product_id: selectedVal,
                        default_container_variant_id: selectedVal,
                      });
                    }}
                    placeholder="Select Returnable Container..."
                    options={
                      formData.default_container_variant_id
                        ? [{ value: formData.default_container_variant_id, label: 'Selected Container' }]
                        : []
                    }
                    async={{
                      url: '/catalogue/products',
                      params: { product_type: 'container', limit: 20 },
                      transform: (res: any) => [
                        { value: '', label: 'Select Container...' },
                        ...(res?.data || []).map((p: any) => ({
                          value: p.variants && p.variants.length > 0 ? String(p.variants[0].id) : String(p.id),
                          label: `${p.name} (${p.unit || 'Nos'})`
                        }))
                      ]
                    }}
                  />
                </div>

                <div style={inlineFieldRowStyle}>
                  <label style={inlineLabelStyle}>Capacity per Container *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="e.g. 7.0"
                    value={formData.container_capacity || ''}
                    onChange={(e) => handleChange({ container_capacity: parseFloat(e.target.value) || 0 })}
                    style={inputStyle}
                  />
                </div>

                <div style={inlineFieldRowStyle}>
                  <label style={inlineLabelStyle}>Capacity UOM *</label>
                  <input
                    type="text"
                    placeholder="e.g. m³, kg, L"
                    value={formData.container_capacity_uom || formData.unit || ''}
                    onChange={(e) => handleChange({ container_capacity_uom: e.target.value })}
                    style={inputStyle}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ── Section 2: Variants ── always visible, 1 default row ── */}
          <div style={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '0.875rem 1.125rem', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '0.825rem', fontWeight: 700, margin: 0, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>{formData.product_type === 'subscription' ? 'Subscription Plans & Editions (Variants)' : 'SKUs & Variants'}</span>
                {generatedVariants.length > 0 && (
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#7c3aed', backgroundColor: '#f3e8ff', border: '1px solid #e9d5ff', padding: '0.1rem 0.5rem', borderRadius: '12px' }}>
                    {generatedVariants.length} Active
                  </span>
                )}
              </h3>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setHasVariants(!hasVariants)}
                  style={{ padding: '0.25rem 0.7rem', fontSize: '0.74rem', borderColor: '#8b5cf6', color: '#7c3aed', height: '28px' }}
                >
                  {hasVariants ? '✕ Hide Attribute Generator' : '✦ Generate from Attributes'}
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    const newVariant: Variant = { name: '', sku: '', sku_code: '', price: 0, hsn: '', weight: 0, dimensions: '', attributes: {}, attrTexts: [] };
                    setGeneratedVariants(prev => [...prev, newVariant]);
                  }}
                  style={{ padding: '0.25rem 0.7rem', fontSize: '0.74rem', backgroundColor: '#3b82f6', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, height: '28px' }}
                >
                  + Add Variant
                </Button>
              </div>
            </div>

            {/* Attribute Generator — shown only when toggled */}
            {hasVariants && (
              <div style={{ backgroundColor: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: '8px', padding: '0.75rem', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#6b21a8' }}>
                    ✦ Generate Variants from Attributes
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#7c3aed' }}>
                    Select options below and click <strong>Generate & Add</strong> to add combinations without clearing existing items
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                  <div style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                    <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#7c3aed' }}>Add Attribute</label>
                    <Select
                      style={selectStyle}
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
                          label: attr.parent_attribute_id ? `↳ ${attr.name} (Child)` : attr.name,
                        }))}
                    />
                  </div>

                  {showAddAttributeInline ? (
                    <div style={{ flex: '2 1 280px', backgroundColor: '#fff', border: '1.5px dashed #8b5cf6', borderRadius: '6px', padding: '0.5rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#6b21a8' }}>New Custom Attribute</div>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <input type="text" placeholder="Attribute name (e.g. Size)" value={inlineAttrName} onChange={(e) => setInlineAttrName(e.target.value)} style={{ ...inputStyle, height: '28px', fontSize: '0.76rem' }} />
                        <input type="text" placeholder="Values (e.g. S, M, L)" value={inlineAttrValues} onChange={(e) => setInlineAttrValues(e.target.value)} style={{ ...inputStyle, height: '28px', fontSize: '0.76rem' }} />
                      </div>
                      <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                        <Button type="button" variant="secondary" onClick={() => setShowAddAttributeInline(false)} style={{ padding: '0.2rem 0.5rem', fontSize: '0.72rem', height: '26px' }}>Cancel</Button>
                        <Button type="button" variant="primary" onClick={handleAddAttributeInline} style={{ padding: '0.2rem 0.5rem', fontSize: '0.72rem', backgroundColor: '#8b5cf6', height: '26px' }}>Create</Button>
                      </div>
                    </div>
                  ) : (
                    <Button type="button" variant="ghost" onClick={() => setShowAddAttributeInline(true)} style={{ borderColor: '#8b5cf6', color: '#8b5cf6', height: '32px', padding: '0.25rem 0.75rem', fontWeight: 600, fontSize: '0.76rem' }}>
                      + New Custom Option
                    </Button>
                  )}
                </div>

                {/* Selected Attributes & Value Chips */}
                {activeAttributeIds.length > 0 && (
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                    {localAttributesList
                      .filter(attr => activeAttributeIds.includes(String(attr.id)))
                      .map(attr => {
                        const selectedVals = bulkSelectedValues[String(attr.id)] || [];
                        const parentAttr = attr.parent_attribute_id
                          ? localAttributesList.find(a => String(a.id) === String(attr.parent_attribute_id))
                          : null;
                        const isParentActive = parentAttr && activeAttributeIds.includes(String(parentAttr.id));
                        const parentSelectedVals = parentAttr ? (bulkSelectedValues[String(parentAttr.id)] || []) : [];

                        // Filter values if parent attribute is active
                        const visibleValues = (isParentActive && parentSelectedVals.length > 0)
                          ? (attr.values || []).filter((v: any) => !v.parent_value_id || parentSelectedVals.includes(String(v.parent_value_id)))
                          : (attr.values || []);

                        return (
                          <div key={attr.id} style={{ padding: '0.45rem 0.6rem', backgroundColor: '#fff', border: '1px solid #e9d5ff', borderRadius: '6px', flex: '1 1 200px', minWidth: '180px', boxSizing: 'border-box' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#4b5563' }}>{attr.name}</span>
                                {parentAttr && (
                                  <span style={{ fontSize: '0.65rem', backgroundColor: '#f3e8ff', color: '#7c3aed', padding: '0.05rem 0.35rem', borderRadius: '4px', fontWeight: 600 }}>
                                    ↳ {parentAttr.name}
                                  </span>
                                )}
                              </div>
                              <button type="button" onClick={() => { setActiveAttributeIds(prev => prev.filter(id => id !== String(attr.id))); setBulkSelectedValues(prev => { const u = { ...prev }; delete u[String(attr.id)]; return u; }); }} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', fontSize: '0.9rem', fontWeight: 'bold', lineHeight: 1 }}>×</button>
                            </div>

                            {isParentActive && parentSelectedVals.length === 0 ? (
                              <div style={{ fontSize: '0.7rem', color: '#7c3aed', fontStyle: 'italic', padding: '0.25rem 0' }}>
                                Select a {parentAttr.name} above to see available {attr.name}s
                              </div>
                            ) : (
                              <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                                {visibleValues.map((v: any) => {
                                  const isSel = selectedVals.includes(String(v.id));
                                  const pVal = parentAttr && v.parent_value_id
                                    ? parentAttr.values?.find((pv: any) => String(pv.id) === String(v.parent_value_id))
                                    : null;

                                  return (
                                    <span
                                      key={v.id}
                                      onClick={() => setBulkSelectedValues(prev => {
                                        const cur = prev[String(attr.id)] || [];
                                        return { ...prev, [String(attr.id)]: cur.includes(String(v.id)) ? cur.filter(x => x !== String(v.id)) : [...cur, String(v.id)] };
                                      })}
                                      style={{
                                        padding: '0.12rem 0.4rem',
                                        borderRadius: '4px',
                                        fontSize: '0.7rem',
                                        fontWeight: 500,
                                        cursor: 'pointer',
                                        userSelect: 'none',
                                        backgroundColor: isSel ? '#8b5cf6' : '#f3f4f6',
                                        color: isSel ? '#fff' : '#4b5563',
                                        border: `1px solid ${isSel ? '#8b5cf6' : '#e5e7eb'}`,
                                        transition: 'all 0.12s ease',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '0.2rem',
                                      }}
                                    >
                                      {pVal && (
                                        <span style={{ fontSize: '0.62rem', opacity: isSel ? 0.9 : 0.7, fontWeight: 600 }}>
                                          [{pVal.value}]
                                        </span>
                                      )}
                                      {v.value}
                                    </span>
                                  );
                                })}
                                {visibleValues.length === 0 && (
                                  <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontStyle: 'italic' }}>
                                    No {attr.name} options for selected {parentAttr?.name}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                )}

                {/* Generator Action Controls */}
                {activeAttributeIds.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.75rem', paddingTop: '0.6rem', borderTop: '1px solid #f3e8ff', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Button
                        type="button"
                        variant="primary"
                        disabled={pendingCombinationCount === 0}
                        onClick={handleGenerateAndAddCombinations}
                        style={{
                          padding: '0.3rem 0.85rem',
                          fontSize: '0.76rem',
                          fontWeight: 700,
                          backgroundColor: pendingCombinationCount > 0 ? '#7c3aed' : '#cbd5e1',
                          borderColor: pendingCombinationCount > 0 ? '#7c3aed' : '#cbd5e1',
                          color: '#ffffff',
                          borderRadius: '6px',
                          cursor: pendingCombinationCount > 0 ? 'pointer' : 'not-allowed',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          height: '30px',
                        }}
                      >
                        <span>✦ Generate & Add to List</span>
                        {pendingCombinationCount > 0 && (
                          <span style={{ backgroundColor: 'rgba(255,255,255,0.28)', padding: '0.1rem 0.45rem', borderRadius: '10px', fontSize: '0.7rem' }}>
                            +{pendingCombinationCount}
                          </span>
                        )}
                      </Button>

                      <Button
                        type="button"
                        variant="secondary"
                        onClick={handleClearAttributeSelections}
                        style={{
                          padding: '0.25rem 0.65rem',
                          fontSize: '0.74rem',
                          borderColor: '#d1d5db',
                          color: '#4b5563',
                          borderRadius: '6px',
                          height: '30px',
                        }}
                      >
                        Reset Chips
                      </Button>
                    </div>

                    {generatedVariants.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearAllVariants}
                        style={{
                          border: 'none',
                          background: 'none',
                          color: '#ef4444',
                          fontSize: '0.74rem',
                          cursor: 'pointer',
                          fontWeight: 600,
                          padding: '0.2rem 0.5rem',
                          textDecoration: 'underline',
                        }}
                      >
                        Clear All Variants ({generatedVariants.length})
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Variants Table */}
            {generatedVariants.length === 0 ? (
              <div style={{ padding: '1.25rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.78rem', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px dashed #cbd5e1' }}>
                No variants yet. Click <strong>+ Add Variant</strong> to add SKUs or use <strong>Generate from Attributes</strong> to auto-create combinations.
              </div>
            ) : (
              <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '6px' }}>
                <table className="erp-table" style={{ fontSize: '0.78rem', width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                      <th style={{ padding: '0.45rem 0.6rem', textAlign: 'left', fontWeight: 700, fontSize: '0.74rem', color: '#475569', minWidth: '180px' }}>Variant / Name</th>
                      <th style={{ padding: '0.45rem 0.6rem', textAlign: 'left', fontWeight: 700, fontSize: '0.74rem', color: '#475569', width: '130px' }}>SKU Code</th>
                      <th style={{ padding: '0.45rem 0.6rem', fontWeight: 700, fontSize: '0.74rem', color: '#475569', textAlign: 'right', width: '100px' }}>MRP</th>
                      <th style={{ padding: '0.45rem 0.6rem', fontWeight: 700, fontSize: '0.74rem', color: '#475569', textAlign: 'right', width: '100px' }}>Sale Price</th>
                      <th style={{ padding: '0.45rem 0.6rem', textAlign: 'center', fontWeight: 700, fontSize: '0.74rem', color: '#475569', width: '65px' }}>Pricelist</th>
                      <th style={{ padding: '0.45rem 0.6rem', textAlign: 'center', fontWeight: 700, fontSize: '0.74rem', color: '#475569', width: '65px' }}>Tax Inc.</th>
                      <th style={{ padding: '0.45rem 0.6rem', textAlign: 'left', fontWeight: 700, fontSize: '0.74rem', color: '#475569', width: '130px' }}>Barcode</th>
                      <th style={{ padding: '0.45rem 0.6rem', textAlign: 'center', fontWeight: 700, fontSize: '0.74rem', color: '#475569', width: '80px' }}>Images</th>
                      <th style={{ padding: '0.45rem 0.6rem', textAlign: 'center', fontWeight: 700, fontSize: '0.74rem', color: '#475569', width: '45px' }}>Remove</th>
                    </tr>
                  </thead>
                  <tbody>
                    {generatedVariants.map((gv, idx) => (
                      <React.Fragment key={(gv as any).id || (gv as any).variant_id || gv.sku || `gv_${idx}`}>
                        <tr style={{ borderTop: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '0.35rem 0.5rem', fontWeight: 600, fontSize: '0.78rem', color: '#1e293b' }}>
                            {gv.attrTexts && gv.attrTexts.length > 0 ? gv.attrTexts.join(', ') : (
                              <input
                                type="text"
                                placeholder="Variant name (e.g. Red / XL)"
                                value={gv.name}
                                onChange={(e) => { const next = [...generatedVariants]; next[idx].name = e.target.value; setGeneratedVariants(next); }}
                                style={cellInput({ width: '100%' })}
                              />
                            )}
                          </td>
                          <td style={{ padding: '0.35rem 0.5rem' }}>
                            <input
                              type="text"
                              placeholder="SKU-001"
                              value={gv.sku}
                              onChange={(e) => { const next = [...generatedVariants]; next[idx].sku = e.target.value; next[idx].sku_code = e.target.value; setGeneratedVariants(next); }}
                              style={cellInput({ width: '100%' })}
                            />
                          </td>
                          <td style={{ padding: '0.35rem 0.5rem' }}>
                            <input
                              type="number"
                              placeholder="0.00"
                              value={gv.mrp ?? ''}
                              onChange={(e) => { const next = [...generatedVariants]; next[idx].mrp = parseFloat(e.target.value) || 0; setGeneratedVariants(next); }}
                              style={cellInput({ width: '100%', textAlign: 'right' })}
                            />
                          </td>
                          <td style={{ padding: '0.35rem 0.5rem' }}>
                            {!gv.is_pricelist_managed ? (
                              <input
                                type="number"
                                placeholder="0.00"
                                value={gv.sale_price ?? ''}
                                onChange={(e) => { const next = [...generatedVariants]; next[idx].price = parseFloat(e.target.value) || 0; next[idx].sale_price = parseFloat(e.target.value) || 0; setGeneratedVariants(next); }}
                                style={cellInput({ width: '100%', textAlign: 'right' })}
                              />
                            ) : (
                              <span style={{ fontSize: '0.72rem', color: '#9ca3af', fontStyle: 'italic', display: 'block', textAlign: 'right', padding: '0.2rem' }}>Pricelist</span>
                            )}
                          </td>
                          <td style={{ padding: '0.35rem 0.5rem', textAlign: 'center' }}>
                            <input type="checkbox" checked={!!gv.is_pricelist_managed} onChange={(e) => { const next = [...generatedVariants]; next[idx].is_pricelist_managed = e.target.checked; setGeneratedVariants(next); }} style={{ cursor: 'pointer', accentColor: '#3b82f6', width: '13px', height: '13px' }} />
                          </td>
                          <td style={{ padding: '0.35rem 0.5rem', textAlign: 'center' }}>
                            <input type="checkbox" checked={!!gv.is_price_tax_inclusive} onChange={(e) => { const next = [...generatedVariants]; next[idx].is_price_tax_inclusive = e.target.checked; setGeneratedVariants(next); }} style={{ cursor: 'pointer', accentColor: '#3b82f6', width: '13px', height: '13px' }} />
                          </td>
                          <td style={{ padding: '0.35rem 0.5rem' }}>
                            <input
                              type="text"
                              placeholder="Barcode"
                              value={gv.barcodes || ''}
                              onChange={(e) => { const next = [...generatedVariants]; next[idx].barcodes = e.target.value; setGeneratedVariants(next); }}
                              style={cellInput({ width: '100%' })}
                            />
                          </td>
                          <td style={{ padding: '0.35rem 0.5rem', textAlign: 'center' }}>
                            <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'center', alignItems: 'center' }}>
                              <button
                                type="button"
                                onClick={() => setExpandedVariantIdx(expandedVariantIdx === idx ? null : idx)}
                                style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#1a56db', fontSize: '0.74rem', fontWeight: 600 }}
                              >
                                {expandedVariantIdx === idx ? 'Hide' : '📸'}
                              </button>
                              {formData.product_type === 'subscription' && (
                                <button
                                  type="button"
                                  onClick={() => setExpandedVariantIdx(expandedVariantIdx === idx ? null : idx)}
                                  style={{
                                    border: '1px solid #6366f1',
                                    borderRadius: '4px',
                                    padding: '0.15rem 0.4rem',
                                    backgroundColor: gv.subscription_rule ? '#e0e7ff' : '#f5f3ff',
                                    color: '#4338ca',
                                    fontSize: '0.7rem',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                  }}
                                  title="Configure Resource Entitlements & Renewal Rates"
                                >
                                  ⚙ Rules {gv.subscription_rule ? '✓' : ''}
                                </button>
                              )}
                            </div>
                          </td>
                          <td style={{ padding: '0.35rem 0.5rem', textAlign: 'center' }}>
                            <button
                              type="button"
                              onClick={() => setGeneratedVariants(prev => prev.filter((_, i) => i !== idx))}
                              style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', fontSize: '1.1rem', fontWeight: 'bold', lineHeight: 1 }}
                              title="Remove Variant"
                            >
                              ×
                            </button>
                          </td>
                        </tr>
                        {expandedVariantIdx === idx && (
                          <tr style={{ backgroundColor: '#f8fafc' }}>
                            <td colSpan={9} style={{ padding: '0.75rem', borderTop: '1px solid #e2e8f0' }}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'flex-start', width: '100%' }}>
                                {formData.product_type === 'subscription' && (
                                  <div style={{ width: '100%' }}>
                                    <VariantSubscriptionRulesEditor
                                      variantName={gv.name || `Edition ${idx + 1}`}
                                      rule={gv.subscription_rule || {
                                        billing_interval: 'ANNUAL',
                                        base_renewal_price: gv.sale_price || gv.price || 0,
                                        resourceRules: [],
                                      }}
                                      onChange={(newRule) => {
                                        const next = [...generatedVariants];
                                        next[idx].subscription_rule = newRule;
                                        setGeneratedVariants(next);
                                      }}
                                    />
                                  </div>
                                )}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', alignItems: 'flex-start', width: '100%' }}>
                                  <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569' }}>
                                    Variant Images ({gv.attrTexts?.join(', ') || gv.name || `Variant ${idx + 1}`})
                                  </span>
                                  <ImageUpload
                                    folder="product-images"
                                    label="Add Variant Images"
                                    value={gv.image_paths || []}
                                    onChange={(urls) => { const next = [...generatedVariants]; next[idx].image_paths = urls; setGeneratedVariants(next); }}
                                    multiple
                                    maxFiles={3}
                                  />
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* ── Section 3 & 4: Side-by-Side (Tracking & Pricing Options | Advanced Ordering & Packaging) ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 1fr) minmax(350px, 2fr)', gap: '0.75rem', alignItems: 'start' }}>
            
            {/* Left Column: Tracking & Pricing Options */}
            <div style={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '0.75rem 1.125rem', height: '100%', boxSizing: 'border-box', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
              <h3 style={{ fontSize: '0.8rem', fontWeight: 700, margin: '0 0 0.6rem', color: '#1e293b', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.35rem' }}>
                Tracking &amp; Pricing Options
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {[
                  { id: 'is_price_tax_inclusive', label: 'Price Tax Inclusive', key: 'is_price_tax_inclusive' },
                  { id: 'is_batch_tracking_enabled', label: 'Batch Tracking', key: 'is_batch_tracking_enabled' },
                  ...(formData.is_batch_tracking_enabled ? [{ id: 'is_expiry_enabled', label: 'Expiry Tracking', key: 'is_expiry_enabled' }] : []),
                  { id: 'is_serial_tracking_enabled', label: 'Serial Tracking', key: 'is_serial_tracking_enabled' },
                  { id: 'is_pricelist_managed', label: 'Pricelist Managed', key: 'is_pricelist_managed' },
                  ...(formData.is_pricelist_managed ? [{ id: 'is_batch_level_pricing_enabled', label: 'Batch Pricing', key: 'is_batch_level_pricing_enabled' }] : []),
                ].map(({ id, label, key }) => (
                  <label key={id} htmlFor={id} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.76rem', fontWeight: 600, color: '#334155', userSelect: 'none' }}>
                    <input
                      type="checkbox"
                      id={id}
                      checked={!!(formData as any)[key]}
                      onChange={(e) => {
                        const val = e.target.checked;
                        if (key === 'is_batch_tracking_enabled' && !val) {
                          handleChange({ is_batch_tracking_enabled: false, is_expiry_enabled: false });
                        } else {
                          handleChange({ [key]: val });
                        }
                      }}
                      style={{ width: '14px', height: '14px', cursor: 'pointer', accentColor: '#3b82f6' }}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            {/* Right Column: Advanced Ordering & Packaging */}
            <div style={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '0.75rem 1.125rem', display: 'flex', flexDirection: 'column', gap: '0.625rem', boxSizing: 'border-box', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
              <h3 style={{ fontSize: '0.8rem', fontWeight: 700, margin: 0, borderBottom: '1px solid #f1f5f9', paddingBottom: '0.35rem', color: '#1e293b' }}>
                Advanced Ordering &amp; Packaging
              </h3>
              
              {/* 4 compact fields */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '0.5rem 0.625rem' }}>
                <div style={inlineFieldRowStyle}>
                  <label style={inlineLabelStyle}>Min Order Qty</label>
                  <input type="number" placeholder="e.g. 5" value={formData.min_order_quantity || ''} onChange={(e) => handleChange({ min_order_quantity: parseInt(e.target.value) || 0 })} style={inputStyle} />
                </div>
                <div style={inlineFieldRowStyle}>
                  <label style={inlineLabelStyle}>Order Multiple</label>
                  <input type="number" placeholder="e.g. 1" value={formData.order_multiple || ''} onChange={(e) => handleChange({ order_multiple: parseInt(e.target.value) || 1 })} style={inputStyle} />
                </div>
                <div style={inlineFieldRowStyle}>
                  <label style={inlineLabelStyle}>Base Unit</label>
                  <input type="text" placeholder="e.g. Tablet" value={formData.unit || ''} onChange={(e) => handleChange({ unit: e.target.value })} style={inputStyle} />
                </div>
                <div style={inlineFieldRowStyle}>
                  <label style={inlineLabelStyle}>Barcodes</label>
                  <input type="text" placeholder="Scan or enter barcode" value={formData.barcodes || ''} onChange={(e) => handleChange({ barcodes: e.target.value })} style={inputStyle} />
                </div>
              </div>

              {/* Packaging options */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569' }}>Packaging &amp; UOM Details</span>
                  <Button
                    type="button"
                    onClick={() => { const updated = [...(formData.packings || [])]; updated.push({ name: '', size: 1, is_default: updated.length === 0, remarks: '' }); handleChange({ packings: updated }); }}
                    style={{ padding: '0.2rem 0.6rem', fontSize: '0.72rem', height: '26px' }}
                  >
                    + Add Packaging
                  </Button>
                </div>
                {(formData.packings || []).length === 0 ? (
                  <div style={{ padding: '0.5rem 0.75rem', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px dashed #cbd5e1', textAlign: 'center', fontSize: '0.74rem', color: '#64748b' }}>
                    No packaging options configured. Click "+ Add Packaging" to set sizes.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    {(formData.packings || []).map((packing, index) => (
                      <div key={(packing as any).id || packing.name || `pkg_${index}`} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', backgroundColor: '#f8fafc', padding: '0.3rem 0.5rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                        <input type="text" placeholder="Package Name (e.g. Box of 10)" value={packing.name} onChange={(e) => { const u = [...formData.packings]; u[index].name = e.target.value; handleChange({ packings: u }); }} style={{ flex: 2, padding: '0.2rem 0.45rem', border: '1px solid #cbd5e1', borderRadius: '5px', fontSize: '0.76rem', height: '28px', boxSizing: 'border-box', outline: 'none' }} required />
                        <input type="number" placeholder="Qty" value={packing.size || ''} onChange={(e) => { const u = [...formData.packings]; u[index].size = parseFloat(e.target.value) || 1; handleChange({ packings: u }); }} style={{ width: '70px', padding: '0.2rem 0.45rem', border: '1px solid #cbd5e1', borderRadius: '5px', fontSize: '0.76rem', height: '28px', boxSizing: 'border-box', outline: 'none' }} required min="0.0001" step="any" />
                        <input type="text" placeholder="Remarks" value={packing.remarks} onChange={(e) => { const u = [...formData.packings]; u[index].remarks = e.target.value; handleChange({ packings: u }); }} style={{ flex: 2, padding: '0.2rem 0.45rem', border: '1px solid #cbd5e1', borderRadius: '5px', fontSize: '0.76rem', height: '28px', boxSizing: 'border-box', outline: 'none' }} />
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.72rem', cursor: 'pointer', userSelect: 'none', fontWeight: 600, color: '#475569', whiteSpace: 'nowrap' }}>
                          <input type="checkbox" checked={packing.is_default} onChange={(e) => { const u = formData.packings.map((p, idx) => ({ ...p, is_default: idx === index ? e.target.checked : false })); handleChange({ packings: u }); }} style={{ width: '13px', height: '13px', accentColor: '#3b82f6' }} /> Default
                        </label>
                        <button type="button" onClick={() => { const u = formData.packings.filter((_, idx) => idx !== index); handleChange({ packings: u }); }} style={{ border: 'none', backgroundColor: 'transparent', color: '#ef4444', cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold', padding: '0 3px' }}>×</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>
      </form>
    </div>
  );
};
