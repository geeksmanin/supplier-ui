import React from 'react';
import { Button, Input, Select } from '@geeksman/core-ui';
import type { GRNItemsPageMobileProps } from './GRNItemsPage.types';

type QCType = 'pass' | 'fail';
const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem'
};

interface GRNItemsAddFormMobileProps {
  p: GRNItemsPageMobileProps;
  setShowScanner: (v: boolean) => void;
}

export const GRNItemsAddFormMobile: React.FC<GRNItemsAddFormMobileProps> = ({ p, setShowScanner }) => (
        <form
          onSubmit={p.handleAddItem}
          style={{
            display: 'flex', flexDirection: 'column', gap: '0.85rem',
            padding: '1rem', border: '1px solid #e2e8f0', borderRadius: 12,
            backgroundColor: '#fff', marginBottom: '1rem'
          }}
        >
          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1e293b' }}>Add item</div>

          <div>
            <label style={labelStyle}>Variant</label>
            <Select
              hideDropdownSearch={false}
              onScanClick={() => setShowScanner(true)}
              value={p.itemForm.variant_id}
              onChange={(val) => {
                const variantId = String(Array.isArray(val) ? val[0] : val || '');
                if (!variantId) {
                  p.handleVariantChange('');
                  p.handleSearchInput('');
                  return;
                }
                const variant = p.variantsList.find(v => String(v.id) === variantId);
                if (variant) {
                  p.selectVariant(variant);
                } else {
                  void p.handleVariantChange(variantId);
                }
              }}
              async={{
                url: '/catalogue/variants',
                searchParam: 'search',
                params: { page: 1, limit: 100 },
                debounceMs: 350,
                transform: (resBody: any) => {
                  const data = resBody?.data ?? [];
                  const list = Array.isArray(data) ? data : [data];
                  list.forEach((v: any) => {
                    if (!p.variantsList.some(existing => String(existing.id) === String(v.id))) {
                      p.variantsList.push(v);
                    }
                  });
                  return list.map((v: any) => ({
                    value: String(v.id),
                    label: v.sku_code ? `${v.sku_code} — ${v.name}` : (v.name || String(v.id))
                  }));
                }
              }}
              options={p.variantsList.map(v => ({
                value: String(v.id),
                label: v.sku_code ? `${v.sku_code} — ${v.name}` : (v.name || String(v.id))
              }))}
              placeholder="Type to search variant..."
              onRefresh={p.openVariantSuggestions}
              clearable
            />
          </div>

          {p.itemPackings.length > 0 && (
            <div>
              <label style={labelStyle}>Packaging</label>
              <Select
                value={p.selectedPackingKey}
                onChange={(val) => p.updateSelectedPacking(String(val))}
                options={[
                  { value: 'unit', label: 'Unit (x1)' },
                  ...p.itemPackings.map((packing) => ({
                    value: `${packing.name}::${packing.size}`,
                    label: `${packing.name} (x${packing.size})`
                  }))
                ]}
              />
            </div>
          )}

          <div>
            <label style={labelStyle}>Batch (optional)</label>
            <Select
              value={p.itemForm.batch_id}
              onChange={(val) => p.updateItemForm({ batch_id: String(val) })}
              options={[
                { value: '', label: 'Create new / auto' },
                ...p.variantBatches.map(b => ({ value: String(b.id), label: b.name }))
              ]}
              onCreateOption={p.handleCreateBatchOnTheFly}
              createOptionText={(term) =>
                term.trim() ? `Create "${term.trim()}"` : 'Create batch'
              }
            />
          </div>

          <div>
            <label style={labelStyle}>Location</label>
            <Select
              value={p.itemForm.target_location_id}
              onChange={(val) => {
                const locationId = String(val);
                p.updateItemForm({ target_location_id: locationId, qc_location_id: locationId });
              }}
              options={p.locations}
            />
          </div>
          <div>
            <label style={labelStyle}>QC Type</label>
            <Select
              value={p.itemForm.qc_type}
              onChange={(val) => p.updateItemForm({ qc_type: val as QCType })}
              options={[
                { value: p.QC_TYPE_PASS, label: 'Pass (Warehouse)' },
                { value: p.QC_TYPE_FAIL, label: 'Fail (Quarantine)' }
              ]}
            />
          </div>
          {p.itemForm.qc_type === p.QC_TYPE_FAIL && (
            <div>
              <label style={{ ...labelStyle, color: '#dc2626' }}>Quarantine Location *</label>
              <Select
                value={p.itemForm.quarantine_location_id}
                onChange={(val) => p.updateItemForm({ quarantine_location_id: String(val) })}
                options={p.quarantineLocations && p.quarantineLocations.length > 0 ? p.quarantineLocations : p.locations}
                placeholder="Select Quarantine Location..."
              />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <div>
              <label style={labelStyle}>Batch Code / Lot</label>
              <Input
                value={p.itemForm.batch_code}
                onChange={(e) => p.updateItemForm({ batch_code: e.target.value })}
                placeholder="e.g. BATCH-2026-09"
              />
            </div>
            <div>
              <label style={labelStyle}>Expiry Date</label>
              <Input
                type="date"
                value={p.itemForm.expiry_date}
                onChange={(e) => p.updateItemForm({ expiry_date: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label style={labelStyle}>
              {p.itemPackings.length > 0 ? 'Quantity Matrix' : 'Quantity'}
            </label>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
              width: '100%',
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              backgroundColor: '#f8fafc',
              padding: '0.5rem',
              boxSizing: 'border-box'
            }}>
              {(p.visibleMultipliers && p.visibleMultipliers.length > 0) ? (
                <>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    fontWeight: 800,
                    color: '#2563eb',
                    fontSize: '0.75rem'
                  }}>
                    Total: {(p.computedTotalUnits ?? p.computedFinalQuantity).toLocaleString()} Units
                  </div>
                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.4rem',
                    alignItems: 'center'
                  }}>
                    {p.visibleMultipliers.map((m) => {
                      const currentVal = p.matrixCounts?.[m.key] !== undefined
                        ? p.matrixCounts[m.key]
                        : (m.key === p.selectedPackingKey ? p.itemForm.quantity : 0);
                      return (
                        <div key={m.key} style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          flex: '1 1 calc(50% - 0.4rem)',
                          minWidth: 100,
                          backgroundColor: currentVal > 0 ? '#eff6ff' : '#ffffff',
                          border: currentVal > 0 ? '1.5px solid #2563eb' : '1px solid #cbd5e1',
                          borderRadius: 7,
                          padding: '0.3rem 0.45rem',
                          height: 36,
                          boxSizing: 'border-box'
                        }}>
                          <span style={{ fontWeight: 800, color: '#1e293b', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                            {m.size.toLocaleString()}×
                          </span>
                          <input
                            type="number"
                            min="0"
                            value={currentVal !== undefined && currentVal !== 0 ? currentVal : (currentVal === 0 ? '0' : '')}
                            onChange={(e) => {
                              const count = Math.max(0, Number.parseInt(e.target.value, 10) || 0);
                              if (p.updateMatrixCount) {
                                p.updateMatrixCount(m.key, count);
                              } else {
                                p.updateItemForm({ quantity: count });
                              }
                            }}
                            placeholder="0"
                            style={{
                              width: '100%',
                              minWidth: 36,
                              padding: '0.15rem 0.25rem',
                              border: '1px solid #cbd5e1',
                              borderRadius: 5,
                              fontSize: '0.8rem',
                              fontWeight: 700,
                              color: '#0f172a',
                              backgroundColor: '#ffffff',
                              outline: 'none',
                              textAlign: 'center'
                            }}
                          />
                          <span style={{ fontSize: '0.7rem', color: '#475569', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 48 }}>
                            {m.name}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <>
                  <Input
                    type="number"
                    value={String(p.itemForm.quantity)}
                    onChange={(e) => p.updateItemForm({ quantity: Number.parseFloat(e.target.value) || 1 })}
                    required
                  />
                  {p.itemPackings.length > 0 && (
                    <div style={{ fontSize: '0.72rem', color: '#2563eb', fontWeight: 600 }}>
                      = {p.computedFinalQuantity} units total
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
          <div>
            <label style={labelStyle}>Barcode (optional)</label>
            <Input
              value={p.itemForm.barcode}
              onChange={(e) => p.updateItemForm({ barcode: e.target.value })}
              placeholder="Scan or enter barcode"
            />
          </div>
          <div>
            <label style={labelStyle}>Comments</label>
            <Input
              value={p.itemForm.comments}
              onChange={(e) => p.updateItemForm({ comments: e.target.value })}
              placeholder="QC remarks, batch notes, etc."
            />
          </div>
          <Button variant="primary" type="submit" disabled={p.addingItem}>
            {p.addingItem ? 'Adding...' : 'Add Item'}
          </Button>
        </form>

);
