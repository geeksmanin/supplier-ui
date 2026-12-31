import React from 'react';
import { Button, Input, Select } from '@geeksman/core-ui';
import type { GRNItemsPageDesktopProps, QCType } from './GRNItemsPage.types';

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem'
};
const fieldWrap: React.CSSProperties = { maxWidth: 480 };

interface GRNItemsAddFormDesktopProps {
  p: GRNItemsPageDesktopProps;
  onOpenScanner: () => void;
  serialInputRef: React.RefObject<HTMLInputElement | null>;
}

export const GRNItemsAddFormDesktop: React.FC<GRNItemsAddFormDesktopProps> = ({ p, onOpenScanner, serialInputRef }) => (
    <form
      onSubmit={p.handleAddItem}
      style={{
        display: 'flex', flexDirection: 'column', gap: '1rem',
        padding: '1.25rem', border: '1px solid #e2e8f0', borderRadius: 12,
        backgroundColor: '#fff'
      }}
    >
      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1e293b' }}>Add Item</div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: p.itemPackings.length > 0
          ? 'minmax(0, 2.2fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 2.4fr)'
          : 'minmax(0, 2.2fr) minmax(0, 1.1fr) minmax(0, 1.1fr) minmax(0, 2.6fr)',
        gap: '0.75rem',
        alignItems: 'end',
        width: '100%'
      }}>
        <div style={{ minWidth: 0 }}>
          <label style={labelStyle}>Variant *</label>
          <Select
            onScanClick={onOpenScanner}
            value={p.itemForm.variant_id}
            onChange={(val) => {
              const variantId = String(val);
              const variant = p.variantsList.find(v => String(v.id) === variantId);
              if (variant) {
                p.selectVariant(variant);
              } else if (!variantId) {
                p.handleVariantChange('');
                p.handleSearchInput('');
              }
            }}
            async={{
              url: '/catalogue/variants',
              searchParam: 'search',
              params: { page: 1, limit: 100 },
              debounceMs: 300,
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
          <div style={{ minWidth: 0 }}>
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

        <div style={{ minWidth: 0 }}>
          <label style={labelStyle}>Batch</label>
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

        <div style={{ minWidth: 0 }}>
          <label style={labelStyle}>Location *</label>
          <Select
            value={p.itemForm.target_location_id}
            onChange={(val) => {
              const locationId = String(val);
              p.updateItemForm({ target_location_id: locationId, qc_location_id: locationId });
            }}
            options={p.locations}
          />
        </div>

        <div style={{ minWidth: 0 }}>
          <label style={labelStyle}>Quantity *</label>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            minHeight: 42,
            width: '100%',
            border: '1px solid #e2e8f0',
            borderRadius: 8,
            backgroundColor: '#f8fafc',
            padding: '0 0.5rem',
            boxSizing: 'border-box'
          }}>
            <div style={{
              display: 'flex',
              flexWrap: 'nowrap',
              gap: '0.4rem',
              alignItems: 'center',
              overflowX: 'auto',
              flex: 1,
              minWidth: 0,
              padding: '4px 0'
            }}>
              {(p.visibleMultipliers ||
                (p.currentMultipliers || [{ key: 'unit', name: 'Unit', size: 1 }]).filter(
                  (m) => m.key === p.selectedPackingKey
                )).map((m: any) => {
                const currentVal = p.matrixCounts?.[m.key] !== undefined ? p.matrixCounts[m.key] : (m.key === p.selectedPackingKey ? p.itemForm.quantity : 0);
                return (
                  <div key={m.key} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    flex: '1 1 0',
                    minWidth: 108,
                    backgroundColor: currentVal > 0 ? '#eff6ff' : '#ffffff',
                    border: currentVal > 0 ? '1.5px solid #2563eb' : '1px solid #cbd5e1',
                    borderRadius: 7,
                    padding: '0.3rem 0.45rem',
                    height: 34,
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
                        const count = Math.max(0, parseInt(e.target.value) || 0);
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
                        maxWidth: 56,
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
            <span style={{
              fontWeight: 800,
              color: '#2563eb',
              fontSize: '0.75rem',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              paddingLeft: '0.25rem',
              borderLeft: '1px solid #e2e8f0'
            }}>
              Total: {(p.computedFinalQuantity || p.computedTotalUnits || p.itemForm.quantity || 0).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: p.itemForm.qc_type === p.QC_TYPE_FAIL ? '150px minmax(0, 1.4fr) minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)' : '150px minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 1fr)',
        gap: '0.75rem',
        alignItems: 'end',
        width: '100%'
      }}>
        <div style={{ minWidth: 0 }}>
          <label style={labelStyle}>QC Status</label>
          <Select
            value={p.itemForm.qc_type}
            onChange={(val) => p.updateItemForm({ qc_type: String(val) as QCType })}
            options={[
              { value: p.QC_TYPE_PASS, label: 'Pass (Warehouse)' },
              { value: p.QC_TYPE_FAIL, label: 'Fail (Quarantine)' }
            ]}
          />
        </div>

        {p.itemForm.qc_type === p.QC_TYPE_FAIL && (
          <div style={{ minWidth: 0 }}>
            <label style={{ ...labelStyle, color: '#dc2626' }}>Quarantine Location *</label>
            <Select
              value={p.itemForm.quarantine_location_id}
              onChange={(val) => p.updateItemForm({ quarantine_location_id: String(val) })}
              options={p.quarantineLocations && p.quarantineLocations.length > 0 ? p.quarantineLocations : p.locations}
              placeholder="Select Quarantine Location..."
            />
          </div>
        )}

        <div style={{ minWidth: 0 }}>
          <label style={labelStyle}>Batch Code / Lot</label>
          <Input
            value={p.itemForm.batch_code}
            onChange={(e) => p.updateItemForm({ batch_code: e.target.value })}
            placeholder="e.g. BATCH-2026-09"
            containerStyle={{ marginBottom: 0 }}
          />
        </div>

        <div style={{ minWidth: 0 }}>
          <label style={labelStyle}>Mfg Date</label>
          <Input
            type="date"
            value={p.itemForm.manufacturing_date}
            onChange={(e) => p.updateItemForm({ manufacturing_date: e.target.value })}
            containerStyle={{ marginBottom: 0 }}
          />
        </div>

        <div style={{ minWidth: 0 }}>
          <label style={labelStyle}>Exp Date</label>
          <Input
            type="date"
            value={p.itemForm.expiry_date}
            onChange={(e) => p.updateItemForm({ expiry_date: e.target.value })}
            containerStyle={{ marginBottom: 0 }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem', alignItems: 'flex-start', width: '100%' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Input
            value={p.itemForm.comments}
            onChange={(e) => p.updateItemForm({ comments: e.target.value })}
            placeholder="Comments / QC remarks (optional)"
            containerStyle={{ marginBottom: 0 }}
          />
        </div>

        {/* === Serial Number Tag Input === */}
        {(() => {
          const serials: string[] = p.itemForm.serial_numbers || [];
          const qty = Math.max(1, Math.round(p.computedFinalQuantity || p.itemForm.quantity || 1));
          const matched = serials.length >= qty;

          const handleSerialKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              const val = (e.currentTarget.value || '').trim();
              if (!val) return;
              if (serials.includes(val)) return; // skip duplicate
              p.updateItemForm({ serial_numbers: [...serials, val] });
              e.currentTarget.value = '';
              // Return focus to scan input for continuous scanning
              setTimeout(() => serialInputRef.current?.focus(), 0);
            }
          };

          const removeSerial = (sn: string) => {
            p.updateItemForm({ serial_numbers: serials.filter(s => s !== sn) });
          };

          return (
            <div style={{ flex: 2, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#475569' }}>Serial Numbers</span>
                <span style={{
                  fontSize: '0.65rem', fontWeight: 700,
                  color: matched ? '#16a34a' : '#d97706',
                  backgroundColor: matched ? '#f0fdf4' : '#fffbeb',
                  border: `1px solid ${matched ? '#bbf7d0' : '#fde68a'}`,
                  borderRadius: '99px', padding: '1px 7px'
                }}>
                  {serials.length}/{qty}
                </span>
              </div>
              {/* Tag chips */}
              {serials.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginBottom: '0.4rem' }}>
                  {serials.map((sn, idx) => (
                    <span key={idx} style={{
                      display: 'inline-flex', alignItems: 'center', gap: '4px',
                      backgroundColor: '#eff6ff', border: '1px solid #bfdbfe',
                      borderRadius: '6px', padding: '2px 8px',
                      fontSize: '0.72rem', fontWeight: 600, color: '#1e40af',
                      fontFamily: 'monospace'
                    }}>
                      {sn}
                      <button
                        type="button"
                        onClick={() => removeSerial(sn)}
                        style={{
                          background: 'none', border: 'none', cursor: 'pointer',
                          color: '#6b7280', padding: '0 1px', fontSize: '0.8rem', lineHeight: 1
                        }}
                      >×</button>
                    </span>
                  ))}
                </div>
              )}
              {/* Scan input */}
              <input
                ref={serialInputRef}
                id="grn-serial-input"
                type="text"
                placeholder="Scan or type serial → Enter to add"
                onKeyDown={handleSerialKeyDown}
                style={{
                  width: '100%',
                  height: '38px',
                  padding: '0 10px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  outline: 'none',
                  boxSizing: 'border-box',
                  fontFamily: 'monospace',
                  backgroundColor: '#fafafa'
                }}
              />
            </div>
          );
        })()}

        <div style={{ flexShrink: 0, alignSelf: 'flex-end' }}>
          <Button
            variant="primary"
            type="submit"
            disabled={p.addingItem}
            style={{ height: '42px', minHeight: '42px', boxSizing: 'border-box', display: 'flex', alignItems: 'center' }}
          >
            {p.addingItem ? '...' : '+ Add Item'}
          </Button>
        </div>
      </div>
    </form>

);
