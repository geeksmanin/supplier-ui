import React from 'react';
import { Button, Select, ImageUpload, Catalogue3DIcon, Subscription3DIcon, Pricing3DIcon, Orders3DIcon } from '@geeksman/core-ui';
import { ProductFormPageProps } from './ProductFormPage';
import { VariantSubscriptionRulesEditor } from './VariantSubscriptionRulesEditor';

export const ProductFormPageMobile: React.FC<ProductFormPageProps> = ({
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
}) => {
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
      <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', width: '100%', padding: '1rem', boxSizing: 'border-box' }}>
        <style>{`
          @keyframes pfp-mb-shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
          }
          .pfp-mb-skeleton-shimmer {
            background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
            background-size: 200% 100%;
            animation: pfp-mb-shimmer 1.5s infinite;
            border-radius: 6px;
          }
        `}</style>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="pfp-mb-skeleton-shimmer" style={{ width: '60%', height: '24px' }} />
          <div className="pfp-mb-skeleton-shimmer" style={{ width: '100%', height: '40px' }} />
          <div className="pfp-mb-skeleton-shimmer" style={{ width: '100%', height: '40px' }} />
          <div className="pfp-mb-skeleton-shimmer" style={{ width: '100%', height: '40px' }} />
          <div className="pfp-mb-skeleton-shimmer" style={{ width: '100%', height: '120px' }} />
        </div>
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
      
      {/* Mobile top action bar (read-only header) */}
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
          Catalogue / Products / <span style={{ fontWeight: 600, color: '#111827' }}>{isEdit ? 'Edit' : 'New'}</span>
        </div>
        <h2 style={{ fontSize: '1rem', fontWeight: 800, margin: '0.1rem 0 0 0', color: '#0f172a' }}>
          {isEdit ? 'Edit Product' : 'Create Product'}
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

        {/* Section 2: Tracking & Pricing */}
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
            <Pricing3DIcon size={22} />
            <span>Tracking & Pricing</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* HSN Code */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>HSN Code</label>
              <div style={inlineInputWrapperStyle}>
                <Select
                  value={formData.hsn || formData.hsn_id || ''}
                  onChange={(val) => {
                    const code = String(val || '');
                    handleChange({ 
                      hsn_id: code,
                      hsn: code
                    });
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
                          label: `${h.hsn} - ${h.description?.length > 30 ? h.description.slice(0, 30) + '...' : h.description} (${h.igst}% GST)`,
                          meta: h,
                        }))
                      ];
                    }
                  }}
                />
              </div>
            </div>

            {/* SKU Code (only if not hasVariants) */}
            {!hasVariants && (
              <div style={inlineFieldRowStyle}>
                <label style={inlineLabelStyle}>SKU Code</label>
                <div style={inlineInputWrapperStyle}>
                  <input
                    type="text"
                    placeholder="SKU"
                    value={formData.sku}
                    onChange={(e) => handleChange({ sku: e.target.value })}
                    style={inputStyle}
                  />
                </div>
              </div>
            )}

            {/* Price List Managed Toggle */}
            {!hasVariants && (
              <div style={checkboxFieldRowStyle}>
                <input
                  type="checkbox"
                  id="is_pricelist_managed_mb"
                  checked={formData.is_pricelist_managed}
                  onChange={(e) => handleChange({ is_pricelist_managed: e.target.checked })}
                  style={checkboxInputStyle}
                />
                <label htmlFor="is_pricelist_managed_mb" style={checkboxLabelStyle}>Pricelist Managed</label>
              </div>
            )}

            {/* Batch Level Pricing Toggle */}
            {!hasVariants && formData.is_pricelist_managed && (
              <div style={checkboxFieldRowStyle}>
                <input
                  type="checkbox"
                  id="is_batch_level_pricing_enabled_mb"
                  checked={formData.is_batch_level_pricing_enabled}
                  onChange={(e) => handleChange({ is_batch_level_pricing_enabled: e.target.checked })}
                  style={checkboxInputStyle}
                />
                <label htmlFor="is_batch_level_pricing_enabled_mb" style={checkboxLabelStyle}>Batch Pricing</label>
              </div>
            )}

            {/* MRP */}
            {!hasVariants && !formData.is_pricelist_managed && (
              <div style={inlineFieldRowStyle}>
                <label style={inlineLabelStyle}>MRP</label>
                <div style={inlineInputWrapperStyle}>
                  <input
                    type="number"
                    placeholder="MRP"
                    value={formData.mrp || ''}
                    onChange={(e) => handleChange({ mrp: parseFloat(e.target.value) || 0 })}
                    style={inputStyle}
                  />
                </div>
              </div>
            )}

            {/* Sale Price */}
            {!hasVariants && !formData.is_pricelist_managed && (
              <div style={inlineFieldRowStyle}>
                <label style={inlineLabelStyle}>Sale Price</label>
                <div style={inlineInputWrapperStyle}>
                  <input
                    type="number"
                    placeholder="Sale"
                    value={formData.sale_price || ''}
                    onChange={(e) => handleChange({ sale_price: parseFloat(e.target.value) || 0 })}
                    style={inputStyle}
                  />
                </div>
              </div>
            )}

            {/* Is Price Tax Inclusive */}
            <div style={checkboxFieldRowStyle}>
              <input
                type="checkbox"
                id="is_price_tax_inclusive_mb"
                checked={formData.is_price_tax_inclusive}
                onChange={(e) => handleChange({ is_price_tax_inclusive: e.target.checked })}
                style={checkboxInputStyle}
              />
              <label htmlFor="is_price_tax_inclusive_mb" style={checkboxLabelStyle}>Price Tax Inclusive</label>
            </div>

            {/* Batch Tracking */}
            <div style={checkboxFieldRowStyle}>
              <input
                type="checkbox"
                id="is_batch_tracking_enabled_mb"
                checked={formData.is_batch_tracking_enabled}
                onChange={(e) => {
                  const checked = e.target.checked;
                  handleChange({
                    is_batch_tracking_enabled: checked,
                    ...(checked ? {} : { is_expiry_enabled: false }),
                  });
                }}
                style={checkboxInputStyle}
              />
              <label htmlFor="is_batch_tracking_enabled_mb" style={checkboxLabelStyle}>Batch Tracking</label>
            </div>

            {/* Expiry Tracking (Only visible when Batch is enabled) */}
            {formData.is_batch_tracking_enabled && (
              <div style={checkboxFieldRowStyle}>
                <input
                  type="checkbox"
                  id="is_expiry_enabled_mb"
                  checked={!!formData.is_expiry_enabled}
                  onChange={(e) => handleChange({ is_expiry_enabled: e.target.checked })}
                  style={checkboxInputStyle}
                />
                <label htmlFor="is_expiry_enabled_mb" style={checkboxLabelStyle}>Expiry Tracking</label>
              </div>
            )}

            {/* Serial Tracking */}
            <div style={checkboxFieldRowStyle}>
              <input
                type="checkbox"
                id="is_serial_tracking_enabled_mb"
                checked={formData.is_serial_tracking_enabled}
                onChange={(e) => handleChange({ is_serial_tracking_enabled: e.target.checked })}
                style={checkboxInputStyle}
              />
              <label htmlFor="is_serial_tracking_enabled_mb" style={checkboxLabelStyle}>Serial Tracking</label>
            </div>

            {/* Multiple Variants Toggle */}
            <div style={checkboxFieldRowStyle}>
              <input
                type="checkbox"
                id="hasVariantsToggle_mb"
                checked={hasVariants}
                onChange={(e) => setHasVariants(e.target.checked)}
                style={checkboxInputStyle}
              />
              <label htmlFor="hasVariantsToggle_mb" style={checkboxLabelStyle}>Multiple Variants</label>
            </div>
          </div>
        </div>

        {/* Advanced Configuration */}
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
            <Orders3DIcon size={22} />
            <span>Advanced Configuration</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Min Order Qty</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  type="number"
                  placeholder="e.g. 5"
                  value={formData.min_order_quantity || ''}
                  onChange={(e) => handleChange({ min_order_quantity: parseInt(e.target.value) || 0 })}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Order Multiple</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  type="number"
                  placeholder="e.g. 1"
                  value={formData.order_multiple || ''}
                  onChange={(e) => handleChange({ order_multiple: parseInt(e.target.value) || 1 })}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Base Unit</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  type="text"
                  placeholder="e.g. Tab"
                  value={formData.unit || ''}
                  onChange={(e) => handleChange({ unit: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>
          </div>

          {/* Packaging details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>Packaging & UOM Details</span>
              <Button
                type="button"
                onClick={() => {
                  const updated = [...(formData.packings || [])];
                  updated.push({ name: '', size: 1, is_default: updated.length === 0, remarks: '' });
                  handleChange({ packings: updated });
                }}
                style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', height: '28px' }}
              >
                + Add
              </Button>
            </div>

            {(formData.packings || []).map((packing, index) => (
              <div key={(packing as any).id || packing.name || `pkg_${index}`} style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.4rem',
                backgroundColor: '#f8fafc',
                padding: '0.5rem',
                borderRadius: '6px',
                border: '1px solid #e2e8f0'
              }}>
                <input
                  type="text"
                  placeholder="Package Name"
                  value={packing.name}
                  onChange={(e) => {
                    const updated = [...formData.packings];
                    updated[index].name = e.target.value;
                    handleChange({ packings: updated });
                  }}
                  style={{ ...inputStyle, height: '32px' }}
                  required
                />
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <input
                    type="number"
                    placeholder="Qty size"
                    value={packing.size || ''}
                    onChange={(e) => {
                      const updated = [...formData.packings];
                      updated[index].size = parseFloat(e.target.value) || 1;
                      handleChange({ packings: updated });
                    }}
                    style={{ ...inputStyle, height: '32px', flex: 1 }}
                    required
                  />
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.72rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={packing.is_default}
                      onChange={(e) => {
                        const updated = formData.packings.map((p, idx) => ({
                          ...p,
                          is_default: idx === index ? e.target.checked : false
                        }));
                        handleChange({ packings: updated });
                      }}
                    />
                    Default
                  </label>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      const updated = formData.packings.filter((_, idx) => idx !== index);
                      handleChange({ packings: updated });
                    }}
                    style={{ color: '#ef4444', height: '32px', padding: '0 0.5rem' }}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Variants */}
        {hasVariants && (
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
            padding: '1rem',
          }}>
            <h3 style={{ fontSize: '0.85rem', fontWeight: 700, borderBottom: '1px solid #f1f5f9', paddingBottom: '0.4rem', marginBottom: '0.75rem', color: '#1e293b', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Subscription3DIcon size={22} />
                <span>{formData.product_type === 'subscription' ? 'Subscription Plans & Editions' : 'Product Variants'}</span>
                {generatedVariants.length > 0 && (
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#7c3aed', backgroundColor: '#f3e8ff', border: '1px solid #e9d5ff', padding: '0.1rem 0.45rem', borderRadius: '10px' }}>
                    {generatedVariants.length} Active
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  const newVariant = { name: '', sku: '', sku_code: '', price: 0, hsn: '', weight: 0, dimensions: '', attributes: {}, attrTexts: [] };
                  setGeneratedVariants(prev => [...prev, newVariant]);
                }}
                style={{ padding: '0.25rem 0.6rem', fontSize: '0.72rem', backgroundColor: '#3b82f6', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}
              >
                + Add Variant
              </button>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {/* Attribute selector */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', backgroundColor: '#f8fafc', padding: '0.5rem', borderRadius: '6px' }}>
                <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#6b21a8', textAlign: 'left' }}>Configure Option Attribute</label>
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
                      label: attr.parent_attribute_id ? `↳ ${attr.name} (Child)` : attr.name,
                    }))}
                />
              </div>

              {/* Active Attributes list */}
              {activeAttributeIds.map(attrId => {
                const attrObj = localAttributesList.find(a => String(a.id) === attrId);
                if (!attrObj) return null;
                const selectedVals = bulkSelectedValues[attrId] || [];
                const parentAttr = attrObj.parent_attribute_id
                  ? localAttributesList.find(a => String(a.id) === String(attrObj.parent_attribute_id))
                  : null;
                const isParentActive = parentAttr && activeAttributeIds.includes(String(parentAttr.id));
                const parentSelectedVals = parentAttr ? (bulkSelectedValues[String(parentAttr.id)] || []) : [];

                const visibleValues = (isParentActive && parentSelectedVals.length > 0)
                  ? (attrObj.values || []).filter((v: any) => !v.parent_value_id || parentSelectedVals.includes(String(v.parent_value_id)))
                  : (attrObj.values || []);

                return (
                  <div key={attrId} style={{ padding: '0.5rem', border: '1px solid #f3e8ff', borderRadius: '6px', textAlign: 'left' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span>{attrObj.name}</span>
                        {parentAttr && (
                          <span style={{ fontSize: '0.65rem', backgroundColor: '#f3e8ff', color: '#7c3aed', padding: '0.05rem 0.35rem', borderRadius: '4px', fontWeight: 600 }}>
                            ↳ {parentAttr.name}
                          </span>
                        )}
                      </div>
                      <span style={{ color: '#ef4444', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 'bold' }} onClick={() => {
                        setActiveAttributeIds(prev => prev.filter(id => id !== attrId));
                        setBulkSelectedValues(prev => {
                          const updated = { ...prev };
                          delete updated[attrId];
                          return updated;
                        });
                      }}>&times;</span>
                    </div>

                    {isParentActive && parentSelectedVals.length === 0 ? (
                      <div style={{ fontSize: '0.7rem', color: '#7c3aed', fontStyle: 'italic', padding: '0.2rem 0' }}>
                        Select a {parentAttr.name} above to see available {attrObj.name}s
                      </div>
                    ) : (
                      <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                        {visibleValues.map((v: any) => {
                          const isSelected = selectedVals.includes(String(v.id));
                          const pVal = parentAttr && v.parent_value_id
                            ? parentAttr.values?.find((pv: any) => String(pv.id) === String(v.parent_value_id))
                            : null;

                          return (
                            <span
                              key={v.id}
                              onClick={() => {
                                setBulkSelectedValues(prev => {
                                  const current = prev[attrId] || [];
                                  const updated = current.includes(String(v.id))
                                    ? current.filter(x => x !== String(v.id))
                                    : [...current, String(v.id)];
                                  return { ...prev, [attrId]: updated };
                                });
                              }}
                              style={{
                                padding: '0.15rem 0.35rem',
                                borderRadius: '4px',
                                fontSize: '0.7rem',
                                backgroundColor: isSelected ? '#8b5cf6' : '#f3f4f6',
                                color: isSelected ? '#ffffff' : '#4b5563',
                                border: '1px solid #e5e7eb',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.2rem',
                              }}
                            >
                              {pVal && (
                                <span style={{ fontSize: '0.62rem', opacity: isSelected ? 0.9 : 0.7, fontWeight: 600 }}>
                                  [{pVal.value}]
                                </span>
                              )}
                              {v.value}
                            </span>
                          );
                        })}
                        {visibleValues.length === 0 && (
                          <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontStyle: 'italic' }}>
                            No {attrObj.name} options for selected {parentAttr?.name}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Generator Action Controls */}
              {activeAttributeIds.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', backgroundColor: '#faf5ff', padding: '0.5rem', borderRadius: '6px', border: '1px solid #e9d5ff' }}>
                  <Button
                    type="button"
                    variant="primary"
                    disabled={pendingCombinationCount === 0}
                    onClick={handleGenerateAndAddCombinations}
                    style={{
                      width: '100%',
                      padding: '0.35rem 0.6rem',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      backgroundColor: pendingCombinationCount > 0 ? '#7c3aed' : '#cbd5e1',
                      borderColor: pendingCombinationCount > 0 ? '#7c3aed' : '#cbd5e1',
                      color: '#ffffff',
                      borderRadius: '6px',
                      cursor: pendingCombinationCount > 0 ? 'pointer' : 'not-allowed',
                      height: '32px',
                    }}
                  >
                    ✦ Generate & Add to List {pendingCombinationCount > 0 ? `(+${pendingCombinationCount})` : ''}
                  </Button>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button
                      type="button"
                      onClick={handleClearAttributeSelections}
                      style={{ border: 'none', background: 'none', color: '#6b7280', fontSize: '0.72rem', cursor: 'pointer', padding: '0.2rem' }}
                    >
                      Reset Chips
                    </button>
                    {generatedVariants.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearAllVariants}
                        style={{ border: 'none', background: 'none', color: '#ef4444', fontSize: '0.72rem', cursor: 'pointer', fontWeight: 600, padding: '0.2rem' }}
                      >
                        Clear All ({generatedVariants.length})
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Generated variants list in mobile */}
              {generatedVariants.map((gv, idx) => (
                <div key={(gv as any).id || (gv as any).variant_id || gv.sku || gv.name || `gv_${idx}`} style={{ padding: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '6px', display: 'flex', flexDirection: 'column', gap: '0.4rem', textAlign: 'left' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1e293b' }}>
                    {gv.attrTexts && gv.attrTexts.length > 0 ? gv.attrTexts.join(', ') : (
                      <input
                        type="text"
                        placeholder={formData.product_type === 'subscription' ? "Plan name (e.g. Starter, Pro)" : "Variant name"}
                        value={gv.name}
                        onChange={(e) => {
                          const next = [...generatedVariants];
                          next[idx].name = e.target.value;
                          setGeneratedVariants(next);
                        }}
                        style={{ ...inputStyle, height: '32px' }}
                      />
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="SKU"
                    value={gv.sku}
                    onChange={(e) => {
                      const next = [...generatedVariants];
                      next[idx].sku = e.target.value;
                      next[idx].sku_code = e.target.value;
                      setGeneratedVariants(next);
                    }}
                    style={{ ...inputStyle, height: '32px' }}
                  />
                  <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                    <input
                      type="number"
                      placeholder="MRP"
                      value={gv.mrp ?? 0}
                      onChange={(e) => {
                        const next = [...generatedVariants];
                        next[idx].mrp = parseFloat(e.target.value) || 0;
                        setGeneratedVariants(next);
                      }}
                      style={{ ...inputStyle, height: '32px', flex: 1 }}
                    />
                    <input
                      type="number"
                      placeholder="Sale Price"
                      value={gv.sale_price ?? 0}
                      onChange={(e) => {
                        const next = [...generatedVariants];
                        next[idx].price = parseFloat(e.target.value) || 0;
                        next[idx].sale_price = parseFloat(e.target.value) || 0;
                        setGeneratedVariants(next);
                      }}
                      style={{ ...inputStyle, height: '32px', flex: 1 }}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.72rem' }}>
                      <input
                        type="checkbox"
                        checked={!!gv.is_price_tax_inclusive}
                        onChange={(e) => {
                          const next = [...generatedVariants];
                          next[idx].is_price_tax_inclusive = e.target.checked;
                          setGeneratedVariants(next);
                        }}
                      />
                      Tax Inc.
                    </label>
                    <span style={{ color: '#ef4444', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }} onClick={() => {
                      setGeneratedVariants(prev => prev.filter((_, i) => i !== idx));
                    }}>Remove</span>
                  </div>

                  {formData.product_type === 'subscription' && (
                    <VariantSubscriptionRulesEditor
                      variantName={gv.name || gv.attrTexts?.join(', ') || `Edition ${idx + 1}`}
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
                      isMobile={true}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky bottom actions fixed for mobile viewport */}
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
        zIndex: 100,
        boxShadow: '0 -4px 6px -1px rgba(0, 0, 0, 0.05)',
      }}>
        <Button variant="secondary" onClick={handleCancel} style={{ flex: 1, height: '40px' }}>Cancel</Button>
        <Button variant="primary" onClick={handleSubmit} style={{ flex: 1, height: '40px' }}>Save Product</Button>
      </div>
    </div>
  );
};
