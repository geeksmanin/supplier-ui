import { PackageCubeIcon, PlusCircleIcon, TagGlyphIcon, HashGlyphIcon, LayersGlyphIcon, RupeeGlyphIcon, CalendarGlyphIcon } from '@geeksman/core-ui';
import React from 'react';
import { InputWithIcon } from './ProductInputWithIcon';
import type { ProductListDesktopProps } from './ProductList.types';

export const ProductFormPricingSection: React.FC<ProductListDesktopProps & { createForm: any }> = (props) => {
  const {
    setIsCreateOpen, editingProduct,
    brandsList, categoriesList, groupsList, createForm,
  } = props;
  const tenantCode = typeof localStorage !== 'undefined' ? (localStorage.getItem('tenant_code') || '') : '';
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    {!hasVariants && (
                      <div style={{ flex: 1 }}>
                        <InputWithIcon
                          icon={
                            <PackageCubeIcon size={18} />
                          }
                          label="SKU Code"
                        >
                          <input
                            type="text"
                            placeholder="e.g. WIDGET-RED"
                            value={formData.sku}
                            onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                            style={{ 
                              padding: '0.65rem 0.75rem', 
                              paddingLeft: '2.75rem',
                              border: '1px solid #d1d5db', 
                              borderRadius: '8px', 
                              fontSize: '0.9rem', 
                              outline: 'none',
                              width: '100%',
                              transition: 'all 0.15s ease'
                            }}
                            onFocus={(e) => {
                              e.target.style.borderColor = 'var(--primary)';
                              e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
                            }}
                            onBlur={(e) => {
                              e.target.style.borderColor = '#d1d5db';
                              e.target.style.boxShadow = 'none';
                            }}
                          />
                        </InputWithIcon>
                      </div>
                    )}

                  <InputWithIcon
                    icon={
                      <PackageCubeIcon size={18} />
                    }
                    label="Barcodes (comma separated)"
                  >
                    <input
                      type="text"
                      placeholder="e.g. 123456789, 987654321"
                      value={formData.barcodes}
                      onChange={(e) => setFormData({ ...formData, barcodes: e.target.value })}
                      style={{ 
                        padding: '0.65rem 0.75rem', 
                        paddingLeft: '2.75rem',
                        border: '1px solid #d1d5db', 
                        borderRadius: '8px', 
                        fontSize: '0.9rem', 
                        outline: 'none',
                        width: '100%',
                        transition: 'all 0.15s ease'
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = 'var(--primary)';
                        e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = '#d1d5db';
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                  </InputWithIcon>

                  {/* Price List Managed Toggle */}
                  {tenantCode !== 'ajitpharma' && (
                    <div
                      onClick={() => setFormData({ ...formData, is_pricelist_managed: !formData.is_pricelist_managed })}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem',
                        borderRadius: '10px', border: `1.5px solid ${formData.is_pricelist_managed ? '#2563eb' : '#e5e7eb'}`,
                        backgroundColor: formData.is_pricelist_managed ? '#f9fafb' : '#ffffff', cursor: 'pointer', userSelect: 'none'
                      }}
                    >
                      <div style={{ width: '36px', height: '20px', borderRadius: '999px', backgroundColor: formData.is_pricelist_managed ? '#2563eb' : '#d1d5db', position: 'relative', flexShrink: 0 }}>
                        <div style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#fff', position: 'absolute', top: '3px', left: formData.is_pricelist_managed ? '19px' : '3px', transition: 'left 0.2s' }} />
                      </div>
                      <div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: formData.is_pricelist_managed ? '#1f2937' : '#374151' }}>Price List Managed</div>
                        <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>Dynamic price resolutions will override base retail/unit prices</div>
                      </div>
                    </div>
                  )}

                  {/* MRP and Sale Price Inputs (conditional) */}
                  {!formData.is_pricelist_managed && (
                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem', textAlign: 'left' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>MRP</label>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={formData.mrp}
                          onChange={(e) => setFormData({ ...formData, mrp: parseFloat(e.target.value) || 0 })}
                          style={{ padding: '0.65rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '0.9rem', outline: 'none', width: '100%', boxSizing: 'border-box' }}
                        />
                      </div>
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem', textAlign: 'left' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>Sale Price</label>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={formData.sale_price}
                          onChange={(e) => setFormData({ ...formData, sale_price: parseFloat(e.target.value) || 0 })}
                          style={{ padding: '0.65rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '0.9rem', outline: 'none', width: '100%', boxSizing: 'border-box' }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Batch Level Pricing Toggle */}
                  <div
                    onClick={() => setFormData({ ...formData, is_batch_level_pricing_enabled: !formData.is_batch_level_pricing_enabled })}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem',
                      borderRadius: '10px', border: `1.5px solid ${formData.is_batch_level_pricing_enabled ? '#2563eb' : '#e5e7eb'}`,
                      backgroundColor: formData.is_batch_level_pricing_enabled ? '#f9fafb' : '#ffffff', cursor: 'pointer', userSelect: 'none'
                    }}
                  >
                    <div style={{ width: '36px', height: '20px', borderRadius: '999px', backgroundColor: formData.is_batch_level_pricing_enabled ? '#2563eb' : '#d1d5db', position: 'relative', flexShrink: 0 }}>
                      <div style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#fff', position: 'absolute', top: '3px', left: formData.is_batch_level_pricing_enabled ? '19px' : '3px', transition: 'left 0.2s' }} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: formData.is_batch_level_pricing_enabled ? '#1f2937' : '#374151' }}>Batch Level Pricing</div>
                      <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>Calculate variant prices using batch cost rules</div>
                    </div>
                  </div>

                  {/* Order Limits: MOQ and Order Multiple */}
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem', textAlign: 'left' }}>
                      <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>Min Order Quantity</label>
                      <input
                        type="number"
                        value={formData.min_order_quantity}
                        onChange={(e) => setFormData({ ...formData, min_order_quantity: parseFloat(e.target.value) || 0 })}
                        style={{ padding: '0.65rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '0.9rem', outline: 'none', width: '100%', boxSizing: 'border-box' }}
                      />
                    </div>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem', textAlign: 'left' }}>
                      <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>Order Multiple</label>
                      <input
                        type="number"
                        value={formData.order_multiple}
                        onChange={(e) => setFormData({ ...formData, order_multiple: parseFloat(e.target.value) || 1 })}
                        style={{ padding: '0.65rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '0.9rem', outline: 'none', width: '100%', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>
    </div>
  );
};
