import React from 'react';
import { Button, Select, ImageUpload, DraftBanner } from '@geeksman/core-ui';
import { ProductFormVariantsTableDesktop } from './ProductFormVariantsTable.desktop';

import { Variant, MetadataItem, ProductFormPageProps } from './ProductFormPage';
import { VariantSubscriptionRulesEditor } from './VariantSubscriptionRulesEditor';

export const ProductFormVariantsSectionDesktop: React.FC<ProductFormPageProps> = (props) => {
  const [attrValueSearch, setAttrValueSearch] = React.useState<Record<string, string>>({});
  const [focusedAttrId, setFocusedAttrId] = React.useState<string | null>(null);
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

  return (
    <>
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

                        const searchQuery = (attrValueSearch[String(attr.id)] || '').trim().toLowerCase();
                        const usedValueIds = new Set<string>(selectedVals.map(String));
                        (generatedVariants || []).forEach((gv: any) => {
                          if (Array.isArray(gv.attribute_value_ids)) {
                            gv.attribute_value_ids.forEach((id: any) => usedValueIds.add(String(id)));
                          }
                          if (Array.isArray(gv.attributes)) {
                            gv.attributes.forEach((a: any) => {
                              if (a?.attribute_value_id) usedValueIds.add(String(a.attribute_value_id));
                              if (a?.value_id) usedValueIds.add(String(a.value_id));
                            });
                          }
                        });

                        const isFocused = focusedAttrId === String(attr.id);
                        const displayedValues = searchQuery
                          ? visibleValues.filter((v: any) => String(v.value || '').toLowerCase().includes(searchQuery)).slice(0, 100)
                          : isFocused
                            ? visibleValues.slice(0, 100)
                            : visibleValues.filter((v: any) => usedValueIds.has(String(v.id)));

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
                              <>
                                <input
                                  type="text"
                                  placeholder={`Search ${attr.name} values...`}
                                  value={attrValueSearch[String(attr.id)] || ''}
                                  onFocus={() => setFocusedAttrId(String(attr.id))}
                                  onBlur={() => setTimeout(() => setFocusedAttrId(prev => prev === String(attr.id) ? null : prev), 180)}
                                  onChange={(e) => setAttrValueSearch(prev => ({ ...prev, [String(attr.id)]: e.target.value }))}
                                  style={{
                                    width: '100%',
                                    height: '26px',
                                    padding: '0.15rem 0.5rem',
                                    fontSize: '0.72rem',
                                    borderRadius: '4px',
                                    border: '1px solid #d8b4fe',
                                    marginBottom: '0.35rem',
                                    boxSizing: 'border-box',
                                    outline: 'none',
                                  }}
                                />
                                <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', maxHeight: (isFocused || searchQuery) ? '160px' : 'none', overflowY: (isFocused || searchQuery) ? 'auto' : 'visible' }}>
                                  {displayedValues.map((v: any) => {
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
                                  {displayedValues.length === 0 && (
                                    <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontStyle: 'italic' }}>
                                      {visibleValues.length === 0
                                        ? `No ${attr.name} options for selected ${parentAttr?.name}`
                                        : searchQuery
                                          ? `No ${attr.name} values matching "${attrValueSearch[String(attr.id)]}"`
                                          : `Type above to search ${visibleValues.length} ${attr.name} values`}
                                    </span>
                                  )}
                                </div>
                              </>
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

            <ProductFormVariantsTableDesktop {...props} />

          </div>
    </>
  );
};
