import React from 'react';
import { Select } from '@geeksman/core-ui';

export const VariantCreateDrawerTrackingSection: React.FC<any> = ({
  inlineFieldRowStyle, inlineLabelStyle, inlineInputWrapperStyle, inputStyle,
  isBatchTrackingEnabled, setIsBatchTrackingEnabled, isExpiryEnabled, setIsExpiryEnabled,
  isSerialTrackingEnabled, setIsSerialTrackingEnabled,
  minOrderQuantity, setMinOrderQuantity, orderMultiple, setOrderMultiple,
  externalId, setExternalId, externalSource, setExternalSource,
  videoUrl, setVideoUrl, isPricelistManaged, setIsPricelistManaged,
  isBatchLevelPricingEnabled, setIsBatchLevelPricingEnabled,
  packings, setPackings, selectedAttrs, setSelectedAttrs, attributesList,
}) => (
  <>
            {/* Batch Tracking */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Batch Tracking</label>
              <div style={{ ...inlineInputWrapperStyle, display: 'flex', alignItems: 'center' }}>
                <input
                  type="checkbox"
                  checked={isBatchTrackingEnabled}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setIsBatchTrackingEnabled(checked);
                    if (!checked) setIsExpiryEnabled(false);
                  }}
                  style={{ transform: 'scale(1.15)', cursor: 'pointer' }}
                />
              </div>
            </div>

            {/* Expiry Tracking (Only visible when Batch is enabled) */}
            {isBatchTrackingEnabled && (
              <div style={inlineFieldRowStyle}>
                <label style={inlineLabelStyle}>Expiry Tracking</label>
                <div style={{ ...inlineInputWrapperStyle, display: 'flex', alignItems: 'center' }}>
                  <input
                    type="checkbox"
                    checked={isExpiryEnabled}
                    onChange={(e) => setIsExpiryEnabled(e.target.checked)}
                    style={{ transform: 'scale(1.15)', cursor: 'pointer' }}
                  />
                </div>
              </div>
            )}

            {/* Serial Tracking */}
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Serial Tracking</label>
              <div style={{ ...inlineInputWrapperStyle, display: 'flex', alignItems: 'center' }}>
                <input
                  type="checkbox"
                  checked={isSerialTrackingEnabled}
                  onChange={(e) => setIsSerialTrackingEnabled(e.target.checked)}
                  style={{ transform: 'scale(1.15)', cursor: 'pointer' }}
                />
              </div>
            </div>

            {/* Packaging Options Section */}
            <div style={{ borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 800, color: '#374151' }}>Packaging Options Override</h4>
                  <p style={{ margin: '0.1rem 0 0 0', fontSize: '0.7rem', color: '#6b7280' }}>Inherited from product if empty</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPackings([...packings, { name: '', size: 1, is_default: packings.length === 0, remarks: '' }])}
                  style={{ border: 'none', backgroundColor: '#475569', color: '#fff', borderRadius: '6px', padding: '0.2rem 0.5rem', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer' }}
                >+ Add</button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {packings.map((packing, index) => (
                  <div key={(packing as any).id || packing.name || `pkg_${index}`} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', backgroundColor: '#f8fafc', padding: '0.5rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <div style={{ flex: 2 }}>
                        <input
                          type="text"
                          placeholder="Name (e.g. Box of 10)"
                          value={packing.name}
                          onChange={(e) => {
                            const updated = [...packings];
                            updated[index].name = e.target.value;
                            setPackings(updated);
                          }}
                          style={{ width: '100%', padding: '0.35rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.82rem', boxSizing: 'border-box', outline: 'none' }}
                          required
                        />
                      </div>
                      <div style={{ width: '70px' }}>
                        <input
                          type="number"
                          placeholder="Size"
                          value={packing.size}
                          onChange={(e) => {
                            const updated = [...packings];
                            updated[index].size = Number(e.target.value) || 1;
                            setPackings(updated);
                          }}
                          style={{ width: '100%', padding: '0.35rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.82rem', boxSizing: 'border-box', outline: 'none' }}
                          required
                          min="0.0001"
                          step="any"
                        />
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <div style={{ flex: 1 }}>
                        <input
                          type="text"
                          placeholder="Remarks"
                          value={packing.remarks}
                          onChange={(e) => {
                            const updated = [...packings];
                            updated[index].remarks = e.target.value;
                            setPackings(updated);
                          }}
                          style={{ width: '100%', padding: '0.35rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.82rem', boxSizing: 'border-box', outline: 'none' }}
                        />
                      </div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.72rem', cursor: 'pointer', userSelect: 'none' }}>
                        <input
                          type="checkbox"
                          checked={packing.is_default}
                          onChange={(e) => {
                            const updated = packings.map((p, idx) => ({
                              ...p,
                              is_default: idx === index ? e.target.checked : false
                            }));
                            setPackings(updated);
                          }}
                        />
                        Default
                      </label>
                      <button
                        type="button"
                        style={{ border: 'none', backgroundColor: '#fef2f2', color: '#ef4444', cursor: 'pointer', fontSize: '0.72rem', padding: '4px 6px', borderRadius: '6px' }}
                        onClick={() => setPackings(packings.filter((_, idx) => idx !== index))}
                      >Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Attributes Section */}
            <div style={{ borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 800, color: '#374151' }}>Option Attributes</h4>
                  <p style={{ margin: '0.1rem 0 0 0', fontSize: '0.7rem', color: '#6b7280' }}>Assign attributes to this variant</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedAttrs([...selectedAttrs, { attributeId: '', valueId: '' }])}
                  style={{ border: 'none', backgroundColor: '#475569', color: '#fff', borderRadius: '6px', padding: '0.2rem 0.5rem', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer' }}
                >+ Add</button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {selectedAttrs.map((sa, idx) => {
                  const attrObj = attributesList.find(a => String(a.id) === sa.attributeId);
                  const availableValues = attrObj ? attrObj.values : [];
                  return (
                    <div key={(sa as any).id || sa.attributeId || `attr_${idx}`} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', backgroundColor: '#f8fafc', padding: '0.5rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: '0.68rem', fontWeight: 700, color: '#4b5563', display: 'block', marginBottom: '0.15rem' }}>Attribute</label>
                        <Select
                          value={sa.attributeId}
                          onChange={(val) => {
                            const newAttrs = [...selectedAttrs];
                            newAttrs[idx].attributeId = String(val);
                            newAttrs[idx].valueId = '';
                            setSelectedAttrs(newAttrs);
                          }}
                          placeholder="Select..."
                          options={attributesList.map(a => ({ value: String(a.id), label: a.name }))}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: '0.68rem', fontWeight: 700, color: '#4b5563', display: 'block', marginBottom: '0.15rem' }}>Value</label>
                        <Select
                          value={sa.valueId}
                          onChange={(val) => {
                            const newAttrs = [...selectedAttrs];
                            newAttrs[idx].valueId = String(val);
                            setSelectedAttrs(newAttrs);
                          }}
                          placeholder="Select..."
                          disabled={!sa.attributeId}
                          options={availableValues.map((v: any) => ({ value: String(v.id), label: v.value }))}
                        />
                      </div>
                      <button
                        type="button"
                        style={{ border: 'none', backgroundColor: '#fef2f2', color: '#ef4444', cursor: 'pointer', fontSize: '1.1rem', padding: '6px 8px', borderRadius: '6px', alignSelf: 'flex-end' }}
                        onClick={() => setSelectedAttrs(selectedAttrs.filter((_, i) => i !== idx))}
                      >×</button>
                    </div>
                  );
                })}
              </div>
            </div>

  </>
);
