import { PackageCubeIcon, PlusCircleIcon, TagGlyphIcon, HashGlyphIcon, LayersGlyphIcon, RupeeGlyphIcon, CalendarGlyphIcon } from '@geeksman/core-ui';
import React from 'react';
import { Button } from '@geeksman/core-ui';
import { InputWithIcon } from './ProductInputWithIcon';
import type { ProductListDesktopProps } from './ProductList.types';

export const ProductCreateTrackingSection: React.FC<ProductListDesktopProps & { createForm: any }> = (props) => {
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

                  <div style={{
                    display: 'flex',
                    padding: '0.85rem 1.25rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    backgroundColor: '#f9fafb',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: '0.5rem'
                  }}>
                    <div 
                      onClick={() => {
                        const nextBatch = !formData.is_batch_tracking_enabled;
                        setFormData({
                          ...formData,
                          is_batch_tracking_enabled: nextBatch,
                          ...(nextBatch ? {} : { is_expiry_enabled: false }),
                        });
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        cursor: 'pointer',
                        userSelect: 'none',
                        flex: 1
                      }}
                    >
                      <div style={{
                        width: '38px',
                        height: '20px',
                        borderRadius: '99px',
                        backgroundColor: formData.is_batch_tracking_enabled ? '#3b82f6' : '#cbd5e1',
                        position: 'relative',
                        transition: 'background-color 0.2s ease'
                      }}>
                        <div style={{
                          width: '14px',
                          height: '14px',
                          borderRadius: '50%',
                          backgroundColor: '#ffffff',
                          position: 'absolute',
                          top: '3px',
                          left: formData.is_batch_tracking_enabled ? '21px' : '3px',
                          transition: 'left 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.15)'
                        }} />
                      </div>
                      
                      <div style={{ color: '#4b5563', display: 'flex', alignItems: 'center' }}>
                        <PackageCubeIcon size={18} />
                      </div>
                      
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>
                        Batch Tracking
                      </span>
                    </div>

                    {formData.is_batch_tracking_enabled && (
                      <>
                        <div style={{ width: '1px', height: '24px', backgroundColor: '#e5e7eb', margin: '0 1rem' }} />
                        <div 
                          onClick={() => setFormData({ ...formData, is_expiry_enabled: !formData.is_expiry_enabled })}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            cursor: 'pointer',
                            userSelect: 'none',
                            flex: 1
                          }}
                        >
                          <div style={{
                            width: '38px',
                            height: '20px',
                            borderRadius: '99px',
                            backgroundColor: formData.is_expiry_enabled ? '#3b82f6' : '#cbd5e1',
                            position: 'relative',
                            transition: 'background-color 0.2s ease'
                          }}>
                            <div style={{
                              width: '14px',
                              height: '14px',
                              borderRadius: '50%',
                              backgroundColor: '#ffffff',
                              position: 'absolute',
                              top: '3px',
                              left: formData.is_expiry_enabled ? '21px' : '3px',
                              transition: 'left 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.15)'
                            }} />
                          </div>
                          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>
                            Expiry Tracking
                          </span>
                        </div>
                      </>
                    )}

                    <div style={{ width: '1px', height: '24px', backgroundColor: '#e5e7eb', margin: '0 1rem' }} />

                    <div 
                      onClick={() => setFormData({ ...formData, is_serial_tracking_enabled: !formData.is_serial_tracking_enabled })}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        cursor: 'pointer',
                        userSelect: 'none',
                        flex: 1
                      }}
                    >
                      <div style={{
                        width: '38px',
                        height: '20px',
                        borderRadius: '99px',
                        backgroundColor: formData.is_serial_tracking_enabled ? '#3b82f6' : '#cbd5e1',
                        position: 'relative',
                        transition: 'background-color 0.2s ease'
                      }}>
                        <div style={{
                          width: '14px',
                          height: '14px',
                          borderRadius: '50%',
                          backgroundColor: '#ffffff',
                          position: 'absolute',
                          top: '3px',
                          left: formData.is_serial_tracking_enabled ? '21px' : '3px',
                          transition: 'left 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.15)'
                        }} />
                      </div>

                      <div style={{ color: '#4b5563', display: 'flex', alignItems: 'center' }}>
                        <PackageCubeIcon size={18} />
                      </div>

                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>
                        Serial Tracking
                      </span>
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    padding: '0.85rem 1.25rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    backgroundColor: '#f9fafb',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: '0.5rem'
                  }}>
                    <div 
                      onClick={() => setFormData({ ...formData, is_active: !formData.is_active })}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        cursor: 'pointer',
                        userSelect: 'none',
                        flex: 1
                      }}
                    >
                      <div style={{
                        width: '38px',
                        height: '20px',
                        borderRadius: '99px',
                        backgroundColor: formData.is_active ? '#10b981' : '#cbd5e1',
                        position: 'relative',
                        transition: 'background-color 0.2s ease'
                      }}>
                        <div style={{
                          width: '14px',
                          height: '14px',
                          borderRadius: '50%',
                          backgroundColor: '#ffffff',
                          position: 'absolute',
                          top: '3px',
                          left: formData.is_active ? '21px' : '3px',
                          transition: 'left 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.15)'
                        }} />
                      </div>
                      
                      <div style={{ color: '#4b5563', display: 'flex', alignItems: 'center' }}>
                        <PackageCubeIcon size={18} />
                      </div>
                      
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>
                        Active Status
                      </span>
                    </div>
                  </div>

                  {/* Packaging Options Section */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', borderTop: '1px solid #f3f4f6', paddingTop: '1.25rem', marginTop: '0.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 800, color: '#1f2937' }}>Packaging Options</h4>
                      <Button
                        type="button"
                        onClick={() => {
                          const updated = [...(formData.packings || [])];
                          updated.push({ name: '', size: 1, is_default: updated.length === 0, remarks: '' });
                          setFormData({ ...formData, packings: updated });
                        }}
                        style={{ padding: '0.3rem 0.75rem', fontSize: '0.8rem' }}
                      >
                        + Add Packing
                      </Button>
                    </div>
                    
                    {(formData.packings || []).length === 0 ? (
                      <span style={{ fontSize: '0.8rem', color: '#9ca3af', fontStyle: 'italic' }}>No packaging options configured.</span>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {(formData.packings || []).map((packing, index) => (
                          <div key={(packing as any).id || packing.name || `pkg_${index}`} style={{
                            display: 'flex',
                            gap: '0.5rem',
                            alignItems: 'center',
                            backgroundColor: '#f9fafb',
                            padding: '0.75rem',
                            borderRadius: '8px',
                            border: '1px solid #e5e7eb'
                          }}>
                            <input
                              type="text"
                              placeholder="Name"
                              value={packing.name}
                              onChange={(e) => {
                                const updated = [...formData.packings];
                                updated[index].name = e.target.value;
                                setFormData({ ...formData, packings: updated });
                              }}
                              style={{ flex: 2, padding: '0.4rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.82rem', width: '100px' }}
                              required
                            />
                            <input
                              type="number"
                              placeholder="Multiplier"
                              value={packing.size}
                              onChange={(e) => {
                                const updated = [...formData.packings];
                                updated[index].size = Number(e.target.value) || 1;
                                setFormData({ ...formData, packings: updated });
                              }}
                              style={{ width: '60px', padding: '0.4rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.82rem' }}
                              required
                              min="0.0001"
                              step="any"
                            />
                            <input
                              type="text"
                              placeholder="Remarks"
                              value={packing.remarks}
                              onChange={(e) => {
                                const updated = [...formData.packings];
                                updated[index].remarks = e.target.value;
                                setFormData({ ...formData, packings: updated });
                              }}
                              style={{ flex: 3, padding: '0.4rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.82rem', width: '100px' }}
                            />
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.75rem', cursor: 'pointer', userSelect: 'none' }}>
                              <input
                                type="checkbox"
                                checked={packing.is_default}
                                onChange={(e) => {
                                  const updated = formData.packings.map((p, idx) => ({
                                    ...p,
                                    is_default: idx === index ? e.target.checked : false
                                  }));
                                  setFormData({ ...formData, packings: updated });
                                }}
                              />
                              Default
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                const updated = formData.packings.filter((_, idx) => idx !== index);
                                setFormData({ ...formData, packings: updated });
                              }}
                              style={{
                                border: 'none',
                                backgroundColor: 'transparent',
                                color: '#ef4444',
                                cursor: 'pointer',
                                fontSize: '1.2rem',
                                lineHeight: 1,
                                padding: '4px'
                              }}
                            >
                              &times;
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
    </>
  );
};
