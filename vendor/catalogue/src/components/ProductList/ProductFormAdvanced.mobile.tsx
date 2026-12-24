import React from 'react';
import * as styles from './ProductFormPage.styles';
import { ProductFormAdvancedExtraMobile } from './ProductFormAdvancedExtra.mobile';
import { Button, Select, ImageUpload, Catalogue3DIcon, Subscription3DIcon, Pricing3DIcon, Orders3DIcon } from '@geeksman/core-ui';
import { ProductFormSectionsMobile } from './ProductFormSections.mobile';
import { ProductFormPageProps } from './ProductFormPage';
import { VariantSubscriptionRulesEditor } from './VariantSubscriptionRulesEditor';

export const ProductFormAdvancedMobile: React.FC<ProductFormPageProps> = (props) => {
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
        {/* Advanced Configuration */}
        <div style={styles.mobStyle83}>
          <h3 style={styles.mobStyle84}>
            <Orders3DIcon size={22} />
            <span>Advanced Configuration</span>
          </h3>

          <div style={styles.mobStyle85}>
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
          <div style={styles.mobStyle86}>
            <div style={styles.mobStyle87}>
              <span style={styles.mobStyle88}>Packaging & UOM Details</span>
              <Button
                type="button"
                onClick={() => {
                  const updated = [...(formData.packings || [])];
                  updated.push({ name: '', size: 1, is_default: updated.length === 0, remarks: '' });
                  handleChange({ packings: updated });
                }}
                style={styles.mobStyle89}
              >
                + Add
              </Button>
            </div>

            {(formData.packings || []).map((packing, index) => (
              <div key={(packing as any).id || packing.name || `pkg_${index}`} style={styles.mobStyle90}>
                <input
                  type="text"
                  placeholder="Package Name"
                  value={packing.name}
                  onChange={(e) => {
                    const updated = [...formData.packings];
                    updated[index].name = e.target.value;
                    handleChange({ packings: updated });
                  }}
                  style={styles.mobStyle91}
                  required
                />
                <div style={styles.mobStyle92}>
                  <input
                    type="number"
                    placeholder="Qty size"
                    value={packing.size || ''}
                    onChange={(e) => {
                      const updated = [...formData.packings];
                      updated[index].size = parseFloat(e.target.value) || 1;
                      handleChange({ packings: updated });
                    }}
                    style={styles.mobStyle93}
                    required
                  />
                  <label style={styles.mobStyle94}>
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
                    style={styles.mobStyle95}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

      <ProductFormAdvancedExtraMobile {...props} />
      {/* Sticky bottom actions fixed for mobile viewport */}
    </>
  );
};
}
