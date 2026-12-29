import { ProductCreateVariantsTable } from './ProductCreateVariantsTable';
import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import { PackageCubeIcon, PlusCircleIcon, TagGlyphIcon, HashGlyphIcon, LayersGlyphIcon, RupeeGlyphIcon, CalendarGlyphIcon } from '@geeksman/core-ui';
import type { ProductListDesktopProps } from './ProductList.types';

export const ProductCreateVariantsSection: React.FC<ProductListDesktopProps & { createForm: any }> = (props) => {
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

  return (
    <>
              {hasVariants && (
                <div style={{ 
                  width: '500px', 
                  padding: '1.5rem', 
                  overflowY: 'auto', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '1.25rem',
                  backgroundColor: '#faf5ff'
                }}>
                  <div style={{ borderBottom: '1px solid #f3e8ff', paddingBottom: '0.5rem', textAlign: 'left' }}>
                    <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#6b21a8' }}>Attributes & Variants</h4>
                    <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.78rem', color: '#7c3aed' }}>Select combinations to generate variants list</p>
                  </div>
                  {/* Attributes Selector Dropdown */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', textAlign: 'left' }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#6b21a8' }}>Configure Option Attribute</label>
                    <Select
                      value=""
                      onChange={(val) => {
                        const v = String(val);
                        if (v && !activeAttributeIds.includes(v)) {
                          setActiveAttributeIds(prev => [...prev, v]);
                        }
                      }}
                      placeholder="-- Choose Attribute to Configure --"
                      options={localAttributesList
                        .filter(attr => !activeAttributeIds.includes(String(attr.id)))
                        .map(attr => ({
                          value: String(attr.id),
                          label: attr.name
                        }))}
                    />
                  </div>
                  {/* Configured Attributes Block */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', textAlign: 'left' }}>
                    {localAttributesList
                      .filter(attr => activeAttributeIds.includes(String(attr.id)))
                      .map(attr => {
                        const selectedVals = bulkSelectedValues[String(attr.id)] || [];
                        return (
                          <div key={attr.id} style={{ 
                            padding: '0.85rem', 
                            backgroundColor: '#ffffff', 
                            border: '1.5px solid #f3e8ff', 
                            borderRadius: '10px',
                            boxShadow: '0 1px 3px rgba(139, 92, 246, 0.05)'
                          }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#4b5563' }}>
                                {attr.name}
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveAttributeIds(prev => prev.filter(id => id !== String(attr.id)));
                                  setBulkSelectedValues(prev => {
                                    const updated = { ...prev };
                                    delete updated[String(attr.id)];
                                    return updated;
                                  });
                                }}
                                style={{
                                  border: 'none',
                                  background: 'none',
                                  cursor: 'pointer',
                                  color: '#ef4444',
                                  fontSize: '1.1rem',
                                  fontWeight: 'bold',
                                  padding: '0 4px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  lineHeight: 1
                                }}
                                title="Remove Attribute"
                              >
                                &times;
                              </button>
                            </div>
                            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                              {attr.values.map((v: any) => {
                                const isSelected = selectedVals.includes(String(v.id));
                                return (
                                  <span
                                    key={v.id}
                                    onClick={() => {
                                      setBulkSelectedValues(prev => {
                                        const current = prev[String(attr.id)] || [];
                                        const updated = current.includes(String(v.id))
                                          ? current.filter(x => x !== String(v.id))
                                          : [...current, String(v.id)];
                                        return { ...prev, [String(attr.id)]: updated };
                                      });
                                    }}
                                    style={{
                                      padding: '0.2rem 0.55rem',
                                      borderRadius: '6px',
                                      fontSize: '0.75rem',
                                      fontWeight: 500,
                                      cursor: 'pointer',
                                      userSelect: 'none',
                                      backgroundColor: isSelected ? '#8b5cf6' : '#f3f4f6',
                                      color: isSelected ? '#ffffff' : '#4b5563',
                                      border: `1px solid ${isSelected ? '#8b5cf6' : '#e5e7eb'}`,
                                      transition: 'all 0.15s ease'
                                    }}
                                  >
                                    {v.value}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        );
                    })}
                    {/* Inline Attribute Creator Panel */}
                    {showAddAttributeInline ? (
                      <div style={{ 
                        padding: '1rem', 
                        backgroundColor: '#ffffff', 
                        border: '1.5px dashed #8b5cf6', 
                        borderRadius: '10px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.75rem'
                      }}>
                        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#6b21a8' }}>New Custom Attribute</div>
                        <input
                          type="text"
                          placeholder="Attribute name (e.g. Size)"
                          value={inlineAttrName}
                          onChange={(e) => setInlineAttrName(e.target.value)}
                          style={{
                            padding: '0.45rem 0.6rem',
                            border: '1.5px solid #e5e7eb',
                            borderRadius: '6px',
                            fontSize: '0.8rem',
                            outline: 'none',
                            width: '100%'
                          }}
                        />
                        <input
                          type="text"
                          placeholder="Values (comma-separated, e.g. S, M, L)"
                          value={inlineAttrValues}
                          onChange={(e) => setInlineAttrValues(e.target.value)}
                          style={{
                            padding: '0.45rem 0.6rem',
                            border: '1.5px solid #e5e7eb',
                            borderRadius: '6px',
                            fontSize: '0.8rem',
                            outline: 'none',
                            width: '100%'
                          }}
                        />
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            onClick={() => setShowAddAttributeInline(false)}
                            style={{ padding: '0.35rem 0.75rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer', backgroundColor: '#ffffff' }}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleAddAttributeInline}
                            style={{ padding: '0.35rem 0.75rem', border: 'none', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer', backgroundColor: '#8b5cf6', color: '#ffffff', fontWeight: 600 }}
                          >
                            Create
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowAddAttributeInline(true)}
                        style={{
                          padding: '0.55rem',
                          border: '1.5px dashed #8b5cf6',
                          borderRadius: '10px',
                          color: '#8b5cf6',
                          backgroundColor: 'transparent',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.35rem',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f5f3ff'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                      >
                        <PlusCircleIcon size={15} style={{ marginRight: '0.35rem' }} />
                        + Add Custom Option
                      </button>
                    )}
                  </div>
                  {/* Generator Action Controls */}
                  {activeAttributeIds.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.6rem 0.8rem', backgroundColor: '#ffffff', borderRadius: '8px', border: '1.5px solid #e9d5ff', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Button
                          type="button"
                          variant="primary"
                          disabled={pendingCombinationCount === 0}
                          onClick={handleGenerateAndAddCombinations}
                          style={{
                            padding: '0.35rem 0.85rem',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            backgroundColor: pendingCombinationCount > 0 ? '#7c3aed' : '#cbd5e1',
                            borderColor: pendingCombinationCount > 0 ? '#7c3aed' : '#cbd5e1',
                            color: '#ffffff',
                            borderRadius: '6px',
                            cursor: pendingCombinationCount > 0 ? 'pointer' : 'not-allowed',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            height: '32px',
                          }}
                        >
                          <span>✦ Generate & Add to List</span>
                          {pendingCombinationCount > 0 && (
                            <span style={{ backgroundColor: 'rgba(255,255,255,0.28)', padding: '0.1rem 0.45rem', borderRadius: '10px', fontSize: '0.72rem' }}>
                              +{pendingCombinationCount}
                            </span>
                          )}
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={handleClearAttributeSelections}
                          style={{
                            padding: '0.3rem 0.65rem',
                            fontSize: '0.75rem',
                            borderColor: '#d1d5db',
                            color: '#4b5563',
                            borderRadius: '6px',
                            height: '32px',
                          }}
                        >
                          Reset Chips
                        </Button>
                      </div>
                    </div>
                  )}
                  <ProductCreateVariantsTable {...props} />
                  {/* Actions for right column */}
                  <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: 'auto', paddingTop: '1.25rem', borderTop: '1px solid #f3e8ff' }}>
                    <button 
                      type="button" 
                      onClick={() => setIsCreateOpen(false)}
                      style={{
                        padding: '0.55rem 1.1rem',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        backgroundColor: '#ffffff',
                        color: '#475569',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      style={{
                        padding: '0.55rem 1.1rem',
                        border: 'none',
                        borderRadius: '8px',
                        backgroundColor: '#8b5cf6',
                        color: '#ffffff',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        boxShadow: '0 2px 6px rgba(139, 92, 246, 0.2)'
                      }}
                    >
                      Save Product
                    </button>
                  </div>
                </div>
              )}
    </>
  );
};
