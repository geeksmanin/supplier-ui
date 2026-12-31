import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import { SupplierProductFormProps } from './SupplierProductForm';

interface VariantsSectionProps {
  hasVariants: boolean;
  localAttributesList: SupplierProductFormProps['localAttributesList'];
  activeAttributeIds: string[];
  setActiveAttributeIds: SupplierProductFormProps['setActiveAttributeIds'];
  bulkSelectedValues: SupplierProductFormProps['bulkSelectedValues'];
  setBulkSelectedValues: SupplierProductFormProps['setBulkSelectedValues'];
  showAddAttributeInline: boolean;
  setShowAddAttributeInline: (v: boolean) => void;
  inlineAttrName: string;
  setInlineAttrName: (v: string) => void;
  inlineAttrValues: string;
  setInlineAttrValues: (v: string) => void;
  handleAddAttributeInline: (e: React.MouseEvent) => void;
  variants: SupplierProductFormProps['variants'];
  handleAddVariant: () => void;
  handleRemoveVariant: (idx: number) => void;
  handleVariantChange: SupplierProductFormProps['handleVariantChange'];
  inputStyle: React.CSSProperties;
  inlineFieldRowStyle: React.CSSProperties;
  inlineLabelStyle: React.CSSProperties;
}

const sectionCardStyle: React.CSSProperties = {
  backgroundColor: '#ffffff',
  borderRadius: '12px',
  border: '1px solid #e2e8f0',
  padding: '1.5rem',
};

const sectionHeadingStyle: React.CSSProperties = {
  fontSize: '0.95rem',
  fontWeight: 700,
  borderBottom: '1px solid #f1f5f9',
  paddingBottom: '0.5rem',
  marginBottom: '1.25rem',
  color: '#1e293b',
  textAlign: 'left',
};

export function SupplierProductFormVariantsSectionDesktop({
  hasVariants,
  localAttributesList,
  activeAttributeIds,
  setActiveAttributeIds,
  bulkSelectedValues,
  setBulkSelectedValues,
  showAddAttributeInline,
  setShowAddAttributeInline,
  inlineAttrName,
  setInlineAttrName,
  inlineAttrValues,
  setInlineAttrValues,
  handleAddAttributeInline,
  variants,
  handleAddVariant,
  handleRemoveVariant,
  handleVariantChange,
  inputStyle,
  inlineFieldRowStyle,
  inlineLabelStyle,
}: VariantsSectionProps) {
  return (
    <>
      {hasVariants && (
        <div style={sectionCardStyle}>
          <h3 style={sectionHeadingStyle}>Product Variants Generator</h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-end', flexWrap: 'wrap', backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ flex: '1 1 250px', display: 'flex', flexDirection: 'column', gap: '0.3rem', textAlign: 'left' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#6b21a8' }}>Configure Option Attribute</label>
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
                      label: attr.name
                    }))}
                />
              </div>

              {showAddAttributeInline ? (
                <div style={{
                  padding: '0.75rem',
                  backgroundColor: '#ffffff',
                  border: '1.5px dashed #8b5cf6',
                  borderRadius: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                  flex: '2 1 300px'
                }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#6b21a8', textAlign: 'left' }}>New Custom Attribute</div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="text"
                      placeholder="Attribute name"
                      value={inlineAttrName}
                      onChange={(e) => setInlineAttrName(e.target.value)}
                      style={{ ...inputStyle, padding: '0.35rem 0.5rem', fontSize: '0.8rem', borderRadius: '6px', maxWidth: 'none', height: '32px', boxSizing: 'border-box' }}
                    />
                    <input
                      type="text"
                      placeholder="Values (comma-separated)"
                      value={inlineAttrValues}
                      onChange={(e) => setInlineAttrValues(e.target.value)}
                      style={{ ...inputStyle, padding: '0.35rem 0.5rem', fontSize: '0.8rem', borderRadius: '6px', maxWidth: 'none', height: '32px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                    <Button type="button" variant="secondary" onClick={() => setShowAddAttributeInline(false)} style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}>Cancel</Button>
                    <Button type="button" variant="primary" onClick={handleAddAttributeInline} style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem', backgroundColor: '#8b5cf6' }}>Create</Button>
                  </div>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowAddAttributeInline(true)}
                  style={{
                    borderColor: '#8b5cf6',
                    color: '#8b5cf6',
                    height: '36px',
                    padding: '0.35rem 1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    fontWeight: 600,
                    fontSize: '0.78rem'
                  }}
                >
                  + Add Custom Option
                </Button>
              )}
            </div>

            {activeAttributeIds.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: '1rem', textAlign: 'left' }}>
                {localAttributesList
                  .filter(attr => activeAttributeIds.includes(String(attr.id)))
                  .map(attr => {
                    const selectedVals = bulkSelectedValues[String(attr.id)] || [];
                    return (
                      <div key={attr.id} style={{ padding: '0.75rem', backgroundColor: '#ffffff', border: '1px solid #f3e8ff', borderRadius: '8px', flex: '1 1 calc(33.333% - 1rem)', minWidth: '240px', boxSizing: 'border-box' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#4b5563' }}>{attr.name}</div>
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
                            style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', fontSize: '1rem', fontWeight: 'bold' }}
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
                                  padding: '0.2rem 0.5rem',
                                  borderRadius: '6px',
                                  fontSize: '0.75rem',
                                  fontWeight: 500,
                                  cursor: 'pointer',
                                  backgroundColor: isSelected ? '#8b5cf6' : '#f3f4f6',
                                  color: isSelected ? '#ffffff' : '#4b5563',
                                  border: `1px solid ${isSelected ? '#8b5cf6' : '#e5e7eb'}`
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
              </div>
            )}
          </div>
        </div>
      )}

      <div style={sectionCardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem', marginBottom: '1.25rem' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0, color: '#1e293b' }}>
            Product SKUs & Pricing
          </h3>
          {!hasVariants && (
            <Button type="button" variant="secondary" onClick={handleAddVariant} style={{ height: '32px', fontSize: '0.78rem' }}>
              + Add Custom SKU
            </Button>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {variants.map((v, idx) => (
            <div key={v.id || v.sku_code || `sku_${idx}`} style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              backgroundColor: '#f8fafc',
              padding: '1rem',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              position: 'relative'
            }}>
              {variants.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveVariant(idx)}
                  style={{ position: 'absolute', top: '10px', right: '10px', border: 'none', background: 'none', color: '#ef4444', fontWeight: 'bold', cursor: 'pointer', fontSize: '1rem' }}
                >
                  &times;
                </button>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '1rem' }}>
                <div style={inlineFieldRowStyle}>
                  <label style={inlineLabelStyle}>Variant Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 500ml Bottle"
                    value={v.name}
                    onChange={(e) => handleVariantChange(idx, 'name', e.target.value)}
                    style={inputStyle}
                  />
                </div>

                <div style={inlineFieldRowStyle}>
                  <label style={inlineLabelStyle}>SKU Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SKU-123"
                    value={v.sku_code}
                    onChange={(e) => handleVariantChange(idx, 'sku_code', e.target.value)}
                    style={inputStyle}
                  />
                </div>

                <div style={inlineFieldRowStyle}>
                  <label style={inlineLabelStyle}>Unit Price (INR)</label>
                  <input
                    type="number"
                    required
                    placeholder="Price"
                    value={v.price || ''}
                    onChange={(e) => handleVariantChange(idx, 'price', parseFloat(e.target.value) || 0)}
                    style={inputStyle}
                  />
                </div>

                <div style={inlineFieldRowStyle}>
                  <label style={inlineLabelStyle}>Min Order Qty</label>
                  <input
                    type="number"
                    required
                    placeholder="Min order"
                    value={v.min_order_qty || ''}
                    onChange={(e) => handleVariantChange(idx, 'min_order_qty', parseInt(e.target.value) || 1)}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={inlineFieldRowStyle}>
                <label style={inlineLabelStyle}>Packings Config (JSON)</label>
                <input
                  type="text"
                  placeholder='e.g. [{"size": "Box", "qty": 12}]'
                  value={v.packings}
                  onChange={(e) => handleVariantChange(idx, 'packings', e.target.value)}
                  style={{ ...inputStyle, maxWidth: 'none' }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
