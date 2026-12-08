import React from 'react';
import * as styles from './ProductFormPage.styles';
import { Button, Select, ImageUpload, DraftBanner } from '@geeksman/core-ui';
import { ProductFormGeneralSectionDesktop } from './ProductFormGeneralSection.desktop';
import { ProductFormVariantsSectionDesktop } from './ProductFormVariantsSection.desktop';

import { Variant, MetadataItem, ProductFormPageProps } from './ProductFormPage';
import { VariantSubscriptionRulesEditor } from './VariantSubscriptionRulesEditor';

export const ProductFormPageDesktop: React.FC<ProductFormPageProps> = (props) => {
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
  hasDraft,
  draftTime,
  handleRestoreDraft,
  handleDismissDraft,
  onAddBrandClick,
  onAddCategoryClick,
  onAddGroupClick,
  onAddHsnClick,
} = props;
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
      <div style={styles.deskStyle1}>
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
        <div style={styles.deskStyle2}>
          <div style={styles.deskStyle3}>
            <div className="pfp-skeleton-shimmer" style={styles.deskStyle4} />
            <div>
              <div className="pfp-skeleton-shimmer" style={styles.deskStyle5} />
              <div className="pfp-skeleton-shimmer" style={styles.deskStyle6} />
            </div>
          </div>
          <div style={styles.deskStyle7}>
            <div className="pfp-skeleton-shimmer" style={styles.deskStyle8} />
            <div className="pfp-skeleton-shimmer" style={styles.deskStyle9} />
          </div>
        </div>
        {/* Form cards skeleton */}
        <div style={styles.deskStyle10}>
          <div style={styles.deskStyle11}>
            <div className="pfp-skeleton-shimmer" style={styles.deskStyle12} />
            <div style={styles.deskStyle13}>
              <div className="pfp-skeleton-shimmer" style={styles.deskStyle14} />
              <div className="pfp-skeleton-shimmer" style={styles.deskStyle15} />
              <div className="pfp-skeleton-shimmer" style={styles.deskStyle16} />
              <div className="pfp-skeleton-shimmer" style={styles.deskStyle17} />
            </div>
          </div>
          <div style={styles.deskStyle18}>
            <div className="pfp-skeleton-shimmer" style={styles.deskStyle19} />
            <div style={styles.deskStyle20}>
              <div className="pfp-skeleton-shimmer" style={styles.deskStyle21} />
              <div className="pfp-skeleton-shimmer" style={styles.deskStyle22} />
              <div className="pfp-skeleton-shimmer" style={styles.deskStyle23} />
            </div>
          </div>
          <div style={styles.deskStyle24}>
            <div style={styles.deskStyle25}>
              <div className="pfp-skeleton-shimmer" style={styles.deskStyle26} />
              <div className="pfp-skeleton-shimmer" style={styles.deskStyle27} />
              <div className="pfp-skeleton-shimmer" style={styles.deskStyle28} />
              <div className="pfp-skeleton-shimmer" style={styles.deskStyle29} />
            </div>
            <div style={styles.deskStyle30}>
              <div className="pfp-skeleton-shimmer" style={styles.deskStyle31} />
              <div style={styles.deskStyle32}>
                <div className="pfp-skeleton-shimmer" style={styles.deskStyle33} />
                <div className="pfp-skeleton-shimmer" style={styles.deskStyle34} />
                <div className="pfp-skeleton-shimmer" style={styles.deskStyle35} />
                <div className="pfp-skeleton-shimmer" style={styles.deskStyle36} />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.deskStyle37}>
      <form onSubmit={handleSubmit} style={styles.deskStyle38}>

        {/* ── Top Action Header Bar ── */}
        <div style={styles.deskStyle39}>
          <div style={styles.deskStyle40}>
            <button
              type="button"
              onClick={handleCancel}
              style={styles.deskStyle41}
              title="Back to Products List (Esc)"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
            </button>
            <div>
              <h1 style={styles.deskStyle42}>
                {isEdit ? 'Edit Product' : 'Create Product'}
              </h1>
              <p style={styles.deskStyle43}>
                {isEdit
                  ? `Update product details and SKUs for ${formData.name}`
                  : 'Create a new product record with optional variants and configurations'}
              </p>
            </div>
          </div>
          <div style={styles.deskStyle44}>
            <Button type="button" variant="secondary" onClick={handleCancel} style={styles.deskStyle45}>Cancel</Button>
            <Button type="submit" variant="primary" style={styles.deskStyle46}>Save Product</Button>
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
        <div style={styles.deskStyle47}>

          <ProductFormGeneralSectionDesktop {...props} />
          <ProductFormVariantsSectionDesktop {...props} />
          {/* ── Section 3 & 4: Side-by-Side (Tracking & Pricing Options | Advanced Ordering & Packaging) ── */}
          <div style={styles.deskStyle48}>
            
            {/* Left Column: Tracking & Pricing Options */}
            <div style={styles.deskStyle49}>
              <h3 style={styles.deskStyle50}>
                Tracking &amp; Pricing Options
              </h3>
              <div style={styles.deskStyle51}>
                {[
                  { id: 'is_price_tax_inclusive', label: 'Price Tax Inclusive', key: 'is_price_tax_inclusive' },
                  { id: 'is_batch_tracking_enabled', label: 'Batch Tracking', key: 'is_batch_tracking_enabled' },
                  ...(formData.is_batch_tracking_enabled ? [{ id: 'is_expiry_enabled', label: 'Expiry Tracking', key: 'is_expiry_enabled' }] : []),
                  { id: 'is_serial_tracking_enabled', label: 'Serial Tracking', key: 'is_serial_tracking_enabled' },
                  { id: 'allow_negative_stock', label: 'Allow Negative Stock', key: 'allow_negative_stock' },
                  { id: 'is_pricelist_managed', label: 'Pricelist Managed', key: 'is_pricelist_managed' },
                  ...(formData.is_pricelist_managed ? [{ id: 'is_batch_level_pricing_enabled', label: 'Batch Pricing', key: 'is_batch_level_pricing_enabled' }] : []),
                ].map(({ id, label, key }) => (
                  <label key={id} htmlFor={id} style={styles.deskStyle52}>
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
                      style={styles.deskStyle53}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            {/* Right Column: Advanced Ordering & Packaging */}
            <div style={styles.deskStyle54}>
              <h3 style={styles.deskStyle55}>
                Advanced Ordering &amp; Packaging
              </h3>
              
              {/* 4 compact fields */}
              <div style={styles.deskStyle56}>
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
              <div style={styles.deskStyle57}>
                <div style={styles.deskStyle58}>
                  <span style={styles.deskStyle59}>Packaging &amp; UOM Details</span>
                  <Button
                    type="button"
                    onClick={() => { const updated = [...(formData.packings || [])]; updated.push({ name: '', size: 1, is_default: updated.length === 0, remarks: '' }); handleChange({ packings: updated }); }}
                    style={styles.deskStyle60}
                  >
                    + Add Packaging
                  </Button>
                </div>
                {(formData.packings || []).length === 0 ? (
                  <div style={styles.deskStyle61}>
                    No packaging options configured. Click "+ Add Packaging" to set sizes.
                  </div>
                ) : (
                  <div style={styles.deskStyle62}>
                    {(formData.packings || []).map((packing, index) => (
                      <div key={(packing as any).id || packing.name || `pkg_${index}`} style={styles.deskStyle63}>
                        <input type="text" placeholder="Package Name (e.g. Box of 10)" value={packing.name} onChange={(e) => { const u = [...formData.packings]; u[index].name = e.target.value; handleChange({ packings: u }); }} style={styles.deskStyle64} required />
                        <input type="number" placeholder="Qty" value={packing.size || ''} onChange={(e) => { const u = [...formData.packings]; u[index].size = parseFloat(e.target.value) || 1; handleChange({ packings: u }); }} style={styles.deskStyle65} required min="0.0001" step="any" />
                        <input type="text" placeholder="Remarks" value={packing.remarks} onChange={(e) => { const u = [...formData.packings]; u[index].remarks = e.target.value; handleChange({ packings: u }); }} style={styles.deskStyle66} />
                        <label style={styles.deskStyle67}>
                          <input type="checkbox" checked={packing.is_default} onChange={(e) => { const u = formData.packings.map((p, idx) => ({ ...p, is_default: idx === index ? e.target.checked : false })); handleChange({ packings: u }); }} style={styles.deskStyle68} /> Default
                        </label>
                        <button type="button" onClick={() => { const u = formData.packings.filter((_, idx) => idx !== index); handleChange({ packings: u }); }} style={styles.deskStyle69}>×</button>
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