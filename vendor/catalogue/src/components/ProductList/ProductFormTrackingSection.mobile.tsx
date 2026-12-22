import React from 'react';
import { Button, Select, ImageUpload, Catalogue3DIcon, Subscription3DIcon, Pricing3DIcon, Orders3DIcon } from '@geeksman/core-ui';
import { ProductFormPageProps } from './ProductFormPage';
import { VariantSubscriptionRulesEditor } from './VariantSubscriptionRulesEditor';

export const ProductFormTrackingSectionMobile: React.FC<ProductFormPageProps> = ({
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
    <>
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
                          label: `${h.hsn} - ${h.description?.length > 30 ? h.description.slice(0, 30) + '...' : h.description} (${h.igst}% GST)${h.is_custom ? ' • Custom' : h.is_overridden ? ' • Overridden' : ''}`,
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

            {/* Allow Negative Stock */}
            <div style={checkboxFieldRowStyle}>
              <input
                type="checkbox"
                id="allow_negative_stock_mb"
                checked={!!formData.allow_negative_stock}
                onChange={(e) => handleChange({ allow_negative_stock: e.target.checked })}
                style={checkboxInputStyle}
              />
              <label htmlFor="allow_negative_stock_mb" style={checkboxLabelStyle}>Allow Negative Stock</label>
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
    </>
  );
};
}
