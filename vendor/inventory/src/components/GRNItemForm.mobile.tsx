import React, { useState } from 'react';
import { Button, Input, Select, SelectOption, BarcodeQRScannerModal } from '@geeksman/core-ui';
import {
  ItemFormData,
  QCType,
  QC_TYPE_PASS,
  QC_TYPE_FAIL,
  CatalogueVariant,
  BatchOption,
  VariantPacking,
  UNIT_PACKING_KEY,
} from './GRNListTypes';

export interface GRNItemFormProps {
  itemForm: ItemFormData;
  setItemForm: React.Dispatch<React.SetStateAction<ItemFormData>>;
  handleAddItem: (e: React.FormEvent) => void;
  addingItem: boolean;
  locations: SelectOption[];
  variantsList: CatalogueVariant[];
  variantBatches: BatchOption[];
  itemPackings: VariantPacking[];
  selectedPackingKey: string;
  updateSelectedPacking: (key: string) => void;
  computedFinalQuantity: number;
  quantityLabelSuffix: string;
  handleVariantChange: (vId: string) => void;
  handleCreateBatchOnTheFly: (searchTerm: string) => Promise<void>;
  setVariantSearch: (val: string) => void;
}

export const GRNItemFormMobile: React.FC<GRNItemFormProps> = ({
  itemForm,
  setItemForm,
  handleAddItem,
  addingItem,
  locations,
  variantsList,
  variantBatches,
  itemPackings,
  selectedPackingKey,
  updateSelectedPacking,
  computedFinalQuantity,
  quantityLabelSuffix,
  handleVariantChange,
  handleCreateBatchOnTheFly,
  setVariantSearch,
}) => {
  const [showScanner, setShowScanner] = useState(false);

  return (
    <>
      <BarcodeQRScannerModal
        isOpen={showScanner}
        onClose={() => setShowScanner(false)}
        lookupUrl="/catalogue/variants"
        onScanSuccess={(v) => {
          handleVariantChange(String(v.id));
          setVariantSearch(v.sku_code ? `${v.sku_code} — ${v.name}` : (v.name || String(v.id)));
        }}
      />
      <form onSubmit={handleAddItem} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem', border: '1px solid #e2e8f0', borderRadius: '10px', backgroundColor: '#f8fafc' }}>
        <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1e293b' }}>Add Item to Receipt</div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Variant</label>
            <Select
              hideDropdownSearch={false}
              onScanClick={() => setShowScanner(true)}
              value={itemForm.variant_id}
              onChange={(val) => {
                const variantId = String(val);
                const variant = variantsList.find(v => String(v.id) === variantId);
                handleVariantChange(variantId);
                if (variant) {
                  setVariantSearch(variant.sku_code ? `${variant.sku_code} — ${variant.name}` : (variant.name || ''));
                } else {
                  setVariantSearch('');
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
                  if (!variantsList.some(existing => String(existing.id) === String(v.id))) {
                    variantsList.push(v);
                  }
                });
                return list.map((v: any) => ({
                  value: String(v.id),
                  label: v.sku_code ? `${v.sku_code} — ${v.name}` : (v.name || String(v.id))
                }));
              }
            }}
            options={variantsList.map(v => ({
              value: String(v.id),
              label: v.sku_code ? `${v.sku_code} — ${v.name}` : (v.name || String(v.id))
            }))}
            placeholder="Type to search variant..."
          />
        </div>

        {itemPackings.length > 0 && (
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Packaging</label>
            <Select
              value={selectedPackingKey}
              onChange={(val) => updateSelectedPacking(String(val))}
              options={[
                { value: UNIT_PACKING_KEY, label: 'Unit (x1)' },
                ...itemPackings.map((packing) => ({
                  value: `${packing.name}::${packing.size}`,
                  label: `${packing.name} (x${packing.size})`
                }))
              ]}
            />
          </div>
        )}

        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Batch (optional)</label>
          <Select
            value={itemForm.batch_id}
            onChange={(val) => setItemForm({ ...itemForm, batch_id: String(val) })}
            options={[
              { value: '', label: 'Create new / auto' },
              ...variantBatches.map(b => ({
                value: String(b.id),
                label: b.name
              }))
            ]}
            onCreateOption={handleCreateBatchOnTheFly}
            createOptionText={(term) =>
              term.trim() ? `Create "${term.trim()}"` : 'Create batch'
            }
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Location</label>
          <Select
            value={itemForm.target_location_id}
            onChange={(val) => {
              const locationId = String(val);
              setItemForm({ ...itemForm, target_location_id: locationId, qc_location_id: locationId });
            }}
            options={locations}
          />
        </div>

        {/* Packaging Quantity Matrix Card */}
        <div style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '10px',
          padding: '0.85rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
              Quantity Matrix (Packings & Multipliers)
            </span>
            <span style={{ fontWeight: 900, color: '#2563eb', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
              Total: {computedFinalQuantity.toLocaleString()} Units
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
            {(() => {
              const multipliers = itemPackings.length > 0
                ? [
                    { key: UNIT_PACKING_KEY, name: 'Unit', size: 1 },
                    ...itemPackings
                      .filter((p) => p.size !== 1)
                      .map((p) => ({ key: `${p.name}::${p.size}`, name: p.name, size: p.size }))
                  ]
                : [{ key: UNIT_PACKING_KEY, name: 'Unit', size: 1 }];

              const selectedKey = selectedPackingKey || UNIT_PACKING_KEY;
              const ordered = [
                ...multipliers.filter((m) => m.key === selectedKey),
                ...multipliers.filter((m) => m.key !== selectedKey)
              ];

              return ordered.map((m) => {
                const isActive = m.key === selectedKey;
                const currentVal = isActive ? (itemForm.quantity || 0) : 0;
                return (
                  <div key={m.key} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    backgroundColor: isActive && currentVal > 0 ? '#eff6ff' : '#f8fafc',
                    border: isActive && currentVal > 0 ? '1.5px solid #2563eb' : '1px solid #cbd5e1',
                    borderRadius: '8px',
                    padding: '0.35rem 0.65rem',
                    flexShrink: 0
                  }}>
                    <span style={{ fontWeight: 800, color: '#2563eb', fontSize: '0.85rem', whiteSpace: 'nowrap', flexShrink: 0, lineHeight: 1 }}>
                      {m.size.toLocaleString()}×
                    </span>
                    <input
                      type="number"
                      min="0"
                      value={currentVal !== 0 ? currentVal : '0'}
                      onChange={(e) => {
                        const count = Math.max(0, Number.parseFloat(e.target.value) || 0);
                        // Selecting this cell zeros others by making it the only active packaging_key
                        setItemForm({
                          ...itemForm,
                          quantity: count,
                          packaging_key: m.key
                        });
                      }}
                      placeholder="0"
                      style={{
                        width: '65px',
                        height: 32,
                        padding: '0.25rem 0.4rem',
                        border: '1px solid #cbd5e1',
                        borderRadius: 6,
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        color: '#0f172a',
                        backgroundColor: '#ffffff',
                        outline: 'none',
                        textAlign: 'center',
                        boxSizing: 'border-box',
                        flexShrink: 0
                      }}
                    />
                    <span style={{ fontSize: '0.75rem', color: '#475569', fontWeight: 600, whiteSpace: 'nowrap', lineHeight: 1 }}>
                      {m.name}
                    </span>
                  </div>
                );
              });
            })()}
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>Comments</label>
          <Input
            value={itemForm.comments}
            onChange={(e) => setItemForm({ ...itemForm, comments: e.target.value })}
            placeholder="QC remarks, batch notes, etc."
          />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
        <Button variant="primary" type="submit" disabled={addingItem}>
          {addingItem ? 'Adding...' : 'Add Item'}
        </Button>
      </div>
    </form>
    </>
  );
};
