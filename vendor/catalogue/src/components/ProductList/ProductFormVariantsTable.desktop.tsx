import React from 'react';
import { Button, Select, ImageUpload, DraftBanner } from '@geeksman/core-ui';

import { Variant, MetadataItem, ProductFormPageProps } from './ProductFormPage';
import { VariantSubscriptionRulesEditor } from './VariantSubscriptionRulesEditor';

export const ProductFormVariantsTableDesktop: React.FC<ProductFormPageProps> = ({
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
    <>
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
    </>
  );
};
}
