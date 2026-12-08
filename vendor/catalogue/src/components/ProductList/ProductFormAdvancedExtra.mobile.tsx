import React from 'react';
import * as styles from './ProductFormPage.styles';
import { Button, Select, ImageUpload, Catalogue3DIcon, Subscription3DIcon, Pricing3DIcon, Orders3DIcon } from '@geeksman/core-ui';
import { ProductFormSectionsMobile } from './ProductFormSections.mobile';
import { ProductFormPageProps } from './ProductFormPage';
import { VariantSubscriptionRulesEditor } from './VariantSubscriptionRulesEditor';

export const ProductFormAdvancedExtraMobile: React.FC<ProductFormPageProps> = (props) => {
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
        {/* Variants */}
        {hasVariants && (
          <div style={styles.mobStyle96}>
            <h3 style={styles.mobStyle97}>
              <div style={styles.mobStyle98}>
                <Subscription3DIcon size={22} />
                <span>{formData.product_type === 'subscription' ? 'Subscription Plans & Editions' : 'Product Variants'}</span>
                {generatedVariants.length > 0 && (
                  <span style={styles.mobStyle99}>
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
                style={styles.mobStyle100}
              >
                + Add Variant
              </button>
            </h3>

            <div style={styles.mobStyle101}>
              {/* Attribute selector */}
              <div style={styles.mobStyle102}>
                <label style={styles.mobStyle103}>Configure Option Attribute</label>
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
                  <div key={attrId} style={styles.mobStyle104}>
                    <div style={styles.mobStyle105}>
                      <div style={styles.mobStyle106}>
                        <span>{attrObj.name}</span>
                        {parentAttr && (
                          <span style={styles.mobStyle107}>
                            ↳ {parentAttr.name}
                          </span>
                        )}
                      </div>
                      <span style={styles.mobStyle108} onClick={() => {
                        setActiveAttributeIds(prev => prev.filter(id => id !== attrId));
                        setBulkSelectedValues(prev => {
                          const updated = { ...prev };
                          delete updated[attrId];
                          return updated;
                        });
                      }}>&times;</span>
                    </div>

                    {isParentActive && parentSelectedVals.length === 0 ? (
                      <div style={styles.mobStyle109}>
                        Select a {parentAttr.name} above to see available {attrObj.name}s
                      </div>
                    ) : (
                      <div style={styles.mobStyle110}>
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
                              style={styles.mobStyle111}
                            >
                              {pVal && (
                                <span style={styles.mobStyle112}>
                                  [{pVal.value}]
                                </span>
                              )}
                              {v.value}
                            </span>
                          );
                        })}
                        {visibleValues.length === 0 && (
                          <span style={styles.mobStyle113}>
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
                <div style={styles.mobStyle114}>
                  <Button
                    type="button"
                    variant="primary"
                    disabled={pendingCombinationCount === 0}
                    onClick={handleGenerateAndAddCombinations}
                    style={styles.mobStyle115}
                  >
                    ✦ Generate & Add to List {pendingCombinationCount > 0 ? `(+${pendingCombinationCount})` : ''}
                  </Button>
                  <div style={styles.mobStyle116}>
                    <button
                      type="button"
                      onClick={handleClearAttributeSelections}
                      style={styles.mobStyle117}
                    >
                      Reset Chips
                    </button>
                    {generatedVariants.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearAllVariants}
                        style={styles.mobStyle118}
                      >
                        Clear All ({generatedVariants.length})
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Generated variants list in mobile */}
              {generatedVariants.map((gv, idx) => (
                <div key={(gv as any).id || (gv as any).variant_id || gv.sku || gv.name || `gv_${idx}`} style={styles.mobStyle119}>
                  <div style={styles.mobStyle120}>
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
                        style={styles.mobStyle121}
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
                    style={styles.mobStyle122}
                  />
                  <div style={styles.mobStyle123}>
                    <input
                      type="number"
                      placeholder="MRP"
                      value={gv.mrp ?? 0}
                      onChange={(e) => {
                        const next = [...generatedVariants];
                        next[idx].mrp = parseFloat(e.target.value) || 0;
                        setGeneratedVariants(next);
                      }}
                      style={styles.mobStyle124}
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
                      style={styles.mobStyle125}
                    />
                  </div>
                  <div style={styles.mobStyle126}>
                    <label style={styles.mobStyle127}>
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
                    <span style={styles.mobStyle128} onClick={() => {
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

    </>
  );
};
}
