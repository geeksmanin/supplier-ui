import React from 'react';
import { Button, Select, ImageUpload, DraftBanner } from '@geeksman/core-ui';

import { Variant, MetadataItem, ProductFormPageProps } from './ProductFormPage';
import { VariantSubscriptionRulesEditor } from './VariantSubscriptionRulesEditor';

export const ProductFormGeneralSectionDesktop: React.FC<ProductFormPageProps> = ({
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

  return (
    <>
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
                          label: `${h.hsn} - ${h.description?.length > 40 ? h.description.slice(0, 40) + '...' : h.description} (${h.igst}% GST)${h.is_custom ? ' • Custom' : h.is_overridden ? ' • Overridden' : ''}`,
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

    </>
  );
};
