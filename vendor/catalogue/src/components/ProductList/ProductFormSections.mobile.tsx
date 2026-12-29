import React from 'react';
import { Button, Select, ImageUpload, Catalogue3DIcon, Subscription3DIcon, Pricing3DIcon, Orders3DIcon } from '@geeksman/core-ui';
import { ProductFormTrackingSectionMobile } from './ProductFormTrackingSection.mobile';
import { ProductFormPageProps } from './ProductFormPage';
import { VariantSubscriptionRulesEditor } from './VariantSubscriptionRulesEditor';

export const ProductFormSectionsMobile: React.FC<ProductFormPageProps> = (props) => {
  const {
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
  onAddBrandClick,
  onAddCategoryClick,
  onAddGroupClick,
  onAddHsnClick,
} = props;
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
    <>
        {/* Section 1: General Information */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '10px',
          border: '1px solid #e2e8f0',
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}>
          <h3 style={{ fontSize: '0.85rem', fontWeight: 700, margin: 0, borderBottom: '1px solid #f1f5f9', paddingBottom: '0.4rem', color: '#1e293b', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Catalogue3DIcon size={22} />
            <span>General Information</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Name */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Product Name *</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acme Widget"
                  value={formData.name}
                  onChange={(e) => handleChange({ name: e.target.value })}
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
                  value={formData.description}
                  onChange={(e) => handleChange({ description: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Product Type */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Product Type *</label>
              <div style={inlineInputWrapperStyle}>
                <Select
                  value={formData.product_type}
                  onChange={(val) => handleChange({ product_type: String(val) })}
                  placeholder="Product Type"
                  options={[
                    { value: 'product', label: 'Standard Product' },
                    { value: 'subscription', label: 'Subscription' },
                    { value: 'service', label: 'Service' },
                    { value: 'addon', label: 'Addon Product' },
                  ]}
                />
              </div>
            </div>

            {/* Brand */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Brand</label>
              <div style={inlineInputWrapperStyle}>
                <Select
                  value={formData.brand_id}
                  onChange={(val) => handleChange({ brand_id: String(val) })}
                  placeholder="Select Brand"
                  onCreateOption={onAddBrandClick}
                  createOptionText="Add New Brand"
                  options={[
                    { value: '', label: 'None (Generic)' },
                    ...brandsList.map(b => ({ value: String(b.id), label: b.name }))
                  ]}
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
            </div>

            {/* Category */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Category</label>
              <div style={inlineInputWrapperStyle}>
                <Select
                  value={formData.category_id}
                  onChange={(val) => handleChange({ category_id: String(val) })}
                  placeholder="Select Category"
                  onCreateOption={onAddCategoryClick}
                  createOptionText="Add New Category"
                  options={[
                    { value: '', label: 'None' },
                    ...categoriesList.map(c => ({ value: String(c.id), label: c.name }))
                  ]}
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
            </div>

            {/* Group */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Group</label>
              <div style={inlineInputWrapperStyle}>
                <Select
                  value={formData.group_id}
                  onChange={(val) => handleChange({ group_id: String(val) })}
                  placeholder="Select Group"
                  onCreateOption={onAddGroupClick}
                  createOptionText="Add New Group"
                  options={[
                    { value: '', label: 'None' },
                    ...groupsList.map(g => ({ value: String(g.id), label: g.name }))
                  ]}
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
            </div>

            {/* Tags */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Tags</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  type="text"
                  placeholder="e.g. new, tag"
                  value={formData.tags}
                  onChange={(e) => handleChange({ tags: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>
          </div>

          {/* Media row */}
          <div style={inlineFieldRowStyle}>
            <label style={inlineLabelStyle}>Product Media</label>
            <div style={inlineInputWrapperStyle}>
              <ImageUpload
                folder="product-images"
                label="Add Media"
                value={formData.image_paths || []}
                onChange={(urls) => handleChange({ image_paths: urls })}
                multiple
                maxFiles={3}
              />
            </div>
          </div>
        </div>

      <ProductFormTrackingSectionMobile {...props} />

    </>
  );
};
}
