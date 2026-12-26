import React from 'react';
import { Select, ImageUpload } from '@geeksman/core-ui';

interface ProductGeneralInfoSectionProps {
  formData: any;
  handleChange: (updates: Record<string, any>) => void;
  brandsList: any[];
  categoriesList: any[];
  groupsList: any[];
  hsnList: any[];
  onAddBrandClick: () => void;
  onAddCategoryClick: () => void;
  onAddGroupClick: () => void;
  onAddHsnClick: () => void;
  cardStyle: React.CSSProperties;
  sectionTitleStyle: React.CSSProperties;
  fieldLabelStyle: React.CSSProperties;
  inputStyle: React.CSSProperties;
  selectStyle: React.CSSProperties;
}

export const ProductGeneralInfoSection: React.FC<ProductGeneralInfoSectionProps> = ({
  formData,
  handleChange,
  brandsList,
  categoriesList,
  groupsList,
  hsnList,
  onAddBrandClick,
  onAddCategoryClick,
  onAddGroupClick,
  onAddHsnClick,
  cardStyle,
  sectionTitleStyle,
  fieldLabelStyle,
  inputStyle,
  selectStyle,
}) => {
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
  const textareaStyle: React.CSSProperties = {
    padding: '0.25rem 0.5rem',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    fontSize: '0.8rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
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
    </>
  );
};
