import React from 'react';
import { Select } from '@geeksman/core-ui';
import type { ProductListDesktopProps } from './ProductList.types';

export const ProductFormVariantsTable: React.FC<ProductListDesktopProps & { createForm: any }> = (props) => {
  const {
    setIsCreateOpen, editingProduct,
    brandsList, categoriesList, groupsList, createForm,
  } = props;
  const {
    activeFormTab,
    setActiveFormTab,
    navigate,
    localAttributesList,
    setLocalAttributesList,
    activeAttributeIds,
    setActiveAttributeIds,
    hasVariants,
    setHasVariants,
    bulkSelectedValues,
    setBulkSelectedValues,
    generatedVariants,
    setGeneratedVariants,
    showAddAttributeInline,
    setShowAddAttributeInline,
    inlineAttrName,
    setInlineAttrName,
    inlineAttrValues,
    setInlineAttrValues,
    formData,
    setFormData,
    pendingCombinationCount,
    handleGenerateAndAddCombinations,
    handleClearAttributeSelections,
    handleClearAllVariants,
    handleAddAttributeInline,
    handleOpenCreate,
    handleOpenDetail,
    handleOpenEdit,
  } = createForm;

                      {generatedVariants.length > 0 && (
                        <button
                          type="button"
                          onClick={handleClearAllVariants}
                          style={{
                            border: 'none',
                            background: 'none',
                            color: '#ef4444',
                            fontSize: '0.75rem',
                            cursor: 'pointer',
                            fontWeight: 600,
                            padding: '0.2rem 0.4rem',
                            textDecoration: 'underline',
                          }}
                        >
                          Clear All ({generatedVariants.length})
                        </button>
                      )}
                    </div>
                  )}
                  {/* Generated Combinations Configurator */}
                  {/* Generated Combinations Configurator */}
                  {generatedVariants.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', textAlign: 'left', marginTop: '0.5rem', overflowX: 'auto' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#374151' }}>Generated Variations ({generatedVariants.length})</span>
                      <div style={{ width: '100%', fontSize: '0.75rem', textAlign: 'left', minWidth: '600px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 70px 70px 1.2fr 70px 1fr 60px', borderBottom: '1.5px solid #e5e7eb', color: '#4b5563', fontWeight: 600 }}>
                          <div style={{ padding: '0.5rem' }}>Variant</div>
                          <div style={{ padding: '0.5rem' }}>SKU Code</div>
                          <div style={{ padding: '0.5rem', textAlign: 'center' }}>Pricelist</div>
                          <div style={{ padding: '0.5rem', textAlign: 'center' }}>Batch Price</div>
                          <div style={{ padding: '0.5rem' }}>MRP / Sale Price</div>
                          <div style={{ padding: '0.5rem' }}>Stock</div>
                          <div style={{ padding: '0.5rem' }}>Barcode</div>
                          <div style={{ padding: '0.5rem', textAlign: 'center' }}>Action</div>
                        </div>
                        {generatedVariants.map((gv, idx) => (
                          <div key={(gv as any).id || (gv as any).variant_id || gv.sku || `gv_${idx}`} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 70px 70px 1.2fr 70px 1fr 60px', borderBottom: '1px solid #f3f4f6', alignItems: 'center' }}>
                            <div style={{ padding: '0.5rem', fontWeight: 600, color: '#111827' }}>
                              {gv.attrTexts.join(', ')}
                            </div>
                            <div style={{ padding: '0.5rem' }}>
                              <input
                                type="text"
                                placeholder="SKU"
                                value={gv.sku}
                                onChange={(e) => {
                                  const updated = [...generatedVariants];
                                  updated[idx].sku = e.target.value;
                                  setGeneratedVariants(updated);
                                }}
                                style={{ padding: '0.35rem 0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.75rem', width: '100%', maxWidth: '120px', outline: 'none', fontFamily: 'monospace' }}
                              />
                            </div>
                            <div style={{ padding: '0.5rem', textAlign: 'center' }}>
                              <input
                                type="checkbox"
                                checked={!!gv.is_pricelist_managed}
                                onChange={(e) => {
                                  const updated = [...generatedVariants];
                                  updated[idx].is_pricelist_managed = e.target.checked;
                                  setGeneratedVariants(updated);
                                }}
                                style={{ cursor: 'pointer' }}
                              />
                            </div>
                            <div style={{ padding: '0.5rem', textAlign: 'center' }}>
                              <input
                                type="checkbox"
                                checked={!!gv.is_batch_level_pricing_enabled}
                                disabled={!gv.is_pricelist_managed}
                                onChange={(e) => {
                                  const updated = [...generatedVariants];
                                  updated[idx].is_batch_level_pricing_enabled = e.target.checked;
                                  setGeneratedVariants(updated);
                                }}
                                style={{ cursor: gv.is_pricelist_managed ? 'pointer' : 'not-allowed' }}
                              />
                            </div>
                            <div style={{ padding: '0.5rem' }}>
                              {!gv.is_pricelist_managed ? (
                                <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                                  <input
                                    type="number"
                                    placeholder="MRP"
                                    value={gv.mrp ?? 0}
                                    onChange={(e) => {
                                      const updated = [...generatedVariants];
                                      updated[idx].mrp = parseFloat(e.target.value) || 0;
                                      setGeneratedVariants(updated);
                                    }}
                                    style={{ padding: '0.35rem 0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.75rem', width: '60px', outline: 'none' }}
                                  />
                                  <input
                                    type="number"
                                    placeholder="Sale"
                                    value={gv.sale_price ?? 0}
                                    onChange={(e) => {
                                      const updated = [...generatedVariants];
                                      updated[idx].sale_price = parseFloat(e.target.value) || 0;
                                      setGeneratedVariants(updated);
                                    }}
                                    style={{ padding: '0.35rem 0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.75rem', width: '60px', outline: 'none' }}
                                  />
                                </div>
                              ) : (
                                <span style={{ fontSize: '0.7rem', color: '#9ca3af', fontStyle: 'italic' }}>Pricelist Managed</span>
                              )}
                            </div>
                            <div style={{ padding: '0.5rem' }}>
                              <input
                                type="number"
                                placeholder="Stock"
                                value={gv.stock ?? 0}
                                onChange={(e) => {
                                  const updated = [...generatedVariants];
                                  updated[idx].stock = parseInt(e.target.value) || 0;
                                  setGeneratedVariants(updated);
                                }}
                                style={{ padding: '0.35rem 0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.75rem', width: '100%', maxWidth: '60px', outline: 'none' }}
                              />
                            </div>
                            <div style={{ padding: '0.5rem' }}>
                              <input
                                type="text"
                                placeholder="Barcode"
                                value={gv.barcodes || ''}
                                onChange={(e) => {
                                  const updated = [...generatedVariants];
                                  updated[idx].barcodes = e.target.value;
                                  setGeneratedVariants(updated);
                                }}
                                style={{ padding: '0.35rem 0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.75rem', width: '100%', maxWidth: '100px', outline: 'none' }}
                              />
                            </div>
                            <div style={{ padding: '0.5rem', textAlign: 'center' }}>
                              <button
                                type="button"
                                onClick={() => {
                                  setGeneratedVariants(prev => prev.filter((_, i) => i !== idx));
                                }}
                                style={{
                                  border: 'none',
                                  background: 'none',
                                  cursor: 'pointer',
                                  color: '#ef4444',
                                  fontSize: '1.1rem',
                                  fontWeight: 'bold',
                                  padding: '0 4px'
                                }}
                                title="Remove Variant"
                              >
                                &times;
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
    </>
  );
};
