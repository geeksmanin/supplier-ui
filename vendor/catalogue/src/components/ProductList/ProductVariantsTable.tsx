import React from 'react';
import { Select, ImageUpload } from '@geeksman/core-ui';
import { Variant } from './ProductFormPage';
import { VariantSubscriptionRulesEditor } from './VariantSubscriptionRulesEditor';

interface ProductVariantsTableProps {
  generatedVariants: Variant[];
  setGeneratedVariants: React.Dispatch<React.SetStateAction<Variant[]>>;
  expandedVariantIdx: number | null;
  setExpandedVariantIdx: (idx: number | null) => void;
  hsnList: any[];
  formData: any;
  inputStyle: React.CSSProperties;
  selectStyle: React.CSSProperties;
}

export const ProductVariantsTable: React.FC<ProductVariantsTableProps> = ({
  generatedVariants,
  setGeneratedVariants,
  expandedVariantIdx,
  setExpandedVariantIdx,
  hsnList,
  formData,
  inputStyle,
  selectStyle,
}) => {
  const thStyle: React.CSSProperties = { padding: '0.45rem 0.6rem', textAlign: 'left', fontWeight: 700, fontSize: '0.74rem', color: '#475569' };
  const chkStyle: React.CSSProperties = { width: '15px', height: '15px', accentColor: '#8b5cf6', cursor: 'pointer' };
  const tdStyle: React.CSSProperties = { padding: '0.35rem 0.5rem' };
  const tdCenterStyle: React.CSSProperties = { padding: '0.35rem 0.5rem', textAlign: 'center' };
  const lblStyle: React.CSSProperties = { fontSize: '0.7rem', fontWeight: 700, color: '#64748b', display: 'block', marginBottom: '0.15rem' };
  const smInputStyle: React.CSSProperties = { ...inputStyle, height: '28px', fontSize: '0.74rem' };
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
                      <th style={thStyle}>SKU Code</th>
                      <th style={thStyle}>MRP</th>
                      <th style={thStyle}>Sale Price</th>
                      <th style={thStyle}>Pricelist</th>
                      <th style={thStyle}>Tax Inc.</th>
                      <th style={thStyle}>Barcode</th>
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
                          <td style={tdStyle}>
                            <input
                              type="text"
                              placeholder="SKU-001"
                              value={gv.sku}
                              onChange={(e) => { const next = [...generatedVariants]; next[idx].sku = e.target.value; next[idx].sku_code = e.target.value; setGeneratedVariants(next); }}
                              style={cellInput({ width: '100%' })}
                            />
                          </td>
                          <td style={tdStyle}>
                            <input
                              type="number"
                              placeholder="0.00"
                              value={gv.mrp ?? ''}
                              onChange={(e) => { const next = [...generatedVariants]; next[idx].mrp = parseFloat(e.target.value) || 0; setGeneratedVariants(next); }}
                              style={cellInput({ width: '100%', textAlign: 'right' })}
                            />
                          </td>
                          <td style={tdStyle}>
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
                          <td style={tdCenterStyle}>
                            <input type="checkbox" checked={!!gv.is_pricelist_managed} onChange={(e) => { const next = [...generatedVariants]; next[idx].is_pricelist_managed = e.target.checked; setGeneratedVariants(next); }} style={{ cursor: 'pointer', accentColor: '#3b82f6', width: '13px', height: '13px' }} />
                          </td>
                          <td style={tdCenterStyle}>
                            <input type="checkbox" checked={!!gv.is_price_tax_inclusive} onChange={(e) => { const next = [...generatedVariants]; next[idx].is_price_tax_inclusive = e.target.checked; setGeneratedVariants(next); }} style={{ cursor: 'pointer', accentColor: '#3b82f6', width: '13px', height: '13px' }} />
                          </td>
                          <td style={tdStyle}>
                            <input
                              type="text"
                              placeholder="Barcode"
                              value={gv.barcodes || ''}
                              onChange={(e) => { const next = [...generatedVariants]; next[idx].barcodes = e.target.value; setGeneratedVariants(next); }}
                              style={cellInput({ width: '100%' })}
                            />
                          </td>
                          <td style={tdCenterStyle}>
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
                          <td style={tdCenterStyle}>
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
          </div>

          {/* ── Section 3 & 4: Side-by-Side (Tracking & Pricing Options | Advanced Ordering & Packaging) ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 1fr) minmax(350px, 2fr)', gap: '0.75rem', alignItems: 'start' }}>
            
            {/* Left Column: Tracking & Pricing Options */}
            <div style={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '0.75rem 1.125rem', height: '100%', boxSizing: 'border-box', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
              <h3 style={{ fontSize: '0.8rem', fontWeight: 700, margin: '0 0 0.6rem', color: '#1e293b', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.35rem' }}>
                Tracking &amp; Pricing Options
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {[
                  { id: 'is_price_tax_inclusive', label: 'Price Tax Inclusive', key: 'is_price_tax_inclusive' },
                  { id: 'is_batch_tracking_enabled', label: 'Batch Tracking', key: 'is_batch_tracking_enabled' },
                  ...(formData.is_batch_tracking_enabled ? [{ id: 'is_expiry_enabled', label: 'Expiry Tracking', key: 'is_expiry_enabled' }] : []),
                  { id: 'is_serial_tracking_enabled', label: 'Serial Tracking', key: 'is_serial_tracking_enabled' },
                  { id: 'is_pricelist_managed', label: 'Pricelist Managed', key: 'is_pricelist_managed' },
                  ...(formData.is_pricelist_managed ? [{ id: 'is_batch_level_pricing_enabled', label: 'Batch Pricing', key: 'is_batch_level_pricing_enabled' }] : []),
                ].map(({ id, label, key }) => (
                  <label key={id} htmlFor={id} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.76rem', fontWeight: 600, color: '#334155', userSelect: 'none' }}>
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
                      style={{ width: '14px', height: '14px', cursor: 'pointer', accentColor: '#3b82f6' }}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            {/* Right Column: Advanced Ordering & Packaging */}
            <div style={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '0.75rem 1.125rem', display: 'flex', flexDirection: 'column', gap: '0.625rem', boxSizing: 'border-box', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
              <h3 style={{ fontSize: '0.8rem', fontWeight: 700, margin: 0, borderBottom: '1px solid #f1f5f9', paddingBottom: '0.35rem', color: '#1e293b' }}>
                Advanced Ordering &amp; Packaging
              </h3>
              
              {/* 4 compact fields */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '0.5rem 0.625rem' }}>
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
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569' }}>Packaging &amp; UOM Details</span>
                  <Button
                    type="button"
                    onClick={() => { const updated = [...(formData.packings || [])]; updated.push({ name: '', size: 1, is_default: updated.length === 0, remarks: '' }); handleChange({ packings: updated }); }}
                    style={{ padding: '0.2rem 0.6rem', fontSize: '0.72rem', height: '26px' }}
                  >
                    + Add Packaging
                  </Button>
                </div>
                {(formData.packings || []).length === 0 ? (
                  <div style={{ padding: '0.5rem 0.75rem', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px dashed #cbd5e1', textAlign: 'center', fontSize: '0.74rem', color: '#64748b' }}>
                    No packaging options configured. Click "+ Add Packaging" to set sizes.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    {(formData.packings || []).map((packing, index) => (
                      <div key={(packing as any).id || packing.name || `pkg_${index}`} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', backgroundColor: '#f8fafc', padding: '0.3rem 0.5rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                        <input type="text" placeholder="Package Name (e.g. Box of 10)" value={packing.name} onChange={(e) => { const u = [...formData.packings]; u[index].name = e.target.value; handleChange({ packings: u }); }} style={{ flex: 2, padding: '0.2rem 0.45rem', border: '1px solid #cbd5e1', borderRadius: '5px', fontSize: '0.76rem', height: '28px', boxSizing: 'border-box', outline: 'none' }} required />
                        <input type="number" placeholder="Qty" value={packing.size || ''} onChange={(e) => { const u = [...formData.packings]; u[index].size = parseFloat(e.target.value) || 1; handleChange({ packings: u }); }} style={{ width: '70px', padding: '0.2rem 0.45rem', border: '1px solid #cbd5e1', borderRadius: '5px', fontSize: '0.76rem', height: '28px', boxSizing: 'border-box', outline: 'none' }} required min="0.0001" step="any" />
                        <input type="text" placeholder="Remarks" value={packing.remarks} onChange={(e) => { const u = [...formData.packings]; u[index].remarks = e.target.value; handleChange({ packings: u }); }} style={{ flex: 2, padding: '0.2rem 0.45rem', border: '1px solid #cbd5e1', borderRadius: '5px', fontSize: '0.76rem', height: '28px', boxSizing: 'border-box', outline: 'none' }} />
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.72rem', cursor: 'pointer', userSelect: 'none', fontWeight: 600, color: '#475569', whiteSpace: 'nowrap' }}>
                          <input type="checkbox" checked={packing.is_default} onChange={(e) => { const u = formData.packings.map((p, idx) => ({ ...p, is_default: idx === index ? e.target.checked : false })); handleChange({ packings: u }); }} style={{ width: '13px', height: '13px', accentColor: '#3b82f6' }} /> Default
                        </label>
                        <button type="button" onClick={() => { const u = formData.packings.filter((_, idx) => idx !== index); handleChange({ packings: u }); }} style={{ border: 'none', backgroundColor: 'transparent', color: '#ef4444', cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold', padding: '0 3px' }}>×</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>


    </>
  );
};
