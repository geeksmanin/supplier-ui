import React, { useState, useRef } from 'react';
import { Button, Input, Select, BarcodeQRScannerModal } from '@geeksman/core-ui';
import type { SelectOption } from '@geeksman/core-ui';
import {
  formatNullableString,
  resolveGRNItemPackagingDisplay,
  type GRN,
  type GRNItem,
  type ItemFormData,
  type CatalogueVariant,
  type BatchOption,
  type VariantPacking,
  type HeaderFormData
} from './GRNListTypes';
import { GRNItemPackagingQty } from './GRNItemPackagingQty';
import { EntityAttachmentsField } from './EntityAttachmentsField';

type QCType = 'pass' | 'fail';

export interface GRNItemsPageDesktopProps {
  grn: GRN;
  isDraft: boolean;
  isPendingApproval: boolean;
  isCompleted: boolean;
  isCancelled: boolean;
  isLocked: boolean;
  itemForm: ItemFormData;
  updateItemForm: (patch: Partial<ItemFormData>) => void;
  locations: SelectOption[];
  variantsList: CatalogueVariant[];
  variantBatches: BatchOption[];
  itemPackings: VariantPacking[];
  variantSearch: string;
  setVariantSearch: (v: string) => void;
  showSuggestions: boolean;
  setShowSuggestions: (v: boolean) => void;
  searchingVariants: boolean;
  handleSearchInput: (val: string) => void;
  openVariantSuggestions: () => void;
  matchesVariantSearch: (v: CatalogueVariant, search: string) => boolean;
  selectVariant: (v: CatalogueVariant) => void;
  handleVariantChange: (variantId: string) => void;
  handleCreateBatchOnTheFly: (searchTerm: string) => void;
  handleAddItem: (e?: React.FormEvent) => void;
  handleRemoveItem: (itemId: number) => void;
  handleComplete: () => void;
  handleSubmitApproval: () => void;
  handleApprove: () => void;
  handleCancel: () => void;
  handleCancelClick: () => void;
  addingItem: boolean;
  completing: boolean;
  matrixCounts?: Record<string, number>;
  currentMultipliers?: { key: string; name: string; size: number }[];
  visibleMultipliers?: { key: string; name: string; size: number }[];
  updateMatrixCount?: (key: string, count: number) => void;
  computedTotalUnits?: number;
  selectedPackingKey: string;
  updateSelectedPacking: (key: string) => void;
  computedFinalQuantity: number;
  quantityLabelSuffix: string;
  resolveLocLabel: (val: string) => string;
  resolveBatchName: (variantId: string, batchId: GRNItem['batch_id']) => string;
  resolveVariantName: (variantId: string) => string;
  resolveSourceLabel: (g: GRN) => string;
  QC_TYPE_PASS: string;
  QC_TYPE_FAIL: string;
  GRN_STATUS_COMPLETED: string;
  handleSaveNewGRN: () => void;
  headerForm: HeaderFormData;
  setHeaderForm: React.Dispatch<React.SetStateAction<HeaderFormData>>;
  suppliers: any[];
  showNewSupplierForm: boolean;
  setShowNewSupplierForm: (val: boolean) => void;
  newSupplierName: string;
  setNewSupplierName: (val: string) => void;
  newSupplierCode: string;
  setNewSupplierCode: (val: string) => void;
  newSupplierPhone: string;
  setNewSupplierPhone: (val: string) => void;
  newSupplierEmail: string;
  setNewSupplierEmail: (val: string) => void;
  handleCreateSupplier: (e: React.MouseEvent) => void;
  creatingSupplier: boolean;
  saving: boolean;
  asyncSupplierConfig?: any;
  asyncSuppliersMap?: any;
  attachmentUrls: string[];
  handleAttachmentChange: (urls: string[]) => void;
  syncingAttachments: boolean;
  grnMediaFolder: string;
  quarantineLocations?: SelectOption[];
  pendingPOLines?: any[];
  loadingPOLines?: boolean;
  handleImportPOLine?: (line: any) => void;
  handleImportAllPOLines?: () => void;
}

export const GRNItemsPageDesktop: React.FC<GRNItemsPageDesktopProps> = (p) => {
  const [showScanner, setShowScanner] = useState(false);
  const serialInputRef = useRef<HTMLInputElement>(null);
  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem'
  };
  const fieldWrap: React.CSSProperties = { maxWidth: 480 };

  const renderAddForm = () => (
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
            onScanClick={() => setShowScanner(true)}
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

  const thStyle: React.CSSProperties = {
    textAlign: 'left',
    padding: '0.65rem 0.75rem',
    fontSize: '0.7rem',
    fontWeight: 700,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    borderBottom: '1px solid #e2e8f0',
    whiteSpace: 'nowrap',
    backgroundColor: '#f8fafc'
  };
  const tdStyle: React.CSSProperties = {
    padding: '0.75rem',
    fontSize: '0.8rem',
    color: '#334155',
    borderBottom: '1px solid #f1f5f9',
    verticalAlign: 'middle'
  };

  const renderItemList = () => (
    <div style={{
      padding: '1.25rem', border: '1px solid #e2e8f0', borderRadius: 12,
      backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '0.75rem',
      minHeight: 280
    }}>
      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1e293b' }}>
        Receipt items ({p.grn.items?.length || 0})
      </div>
      {p.grn.items && p.grn.items.length > 0 ? (
        <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: 10 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 640 }}>
            <thead>
              <tr>
                <th style={thStyle}>Variant</th>
                <th style={thStyle}>SKU</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Pack Qty</th>
                <th style={thStyle}>Batch</th>
                <th style={thStyle}>Location</th>
                <th style={thStyle}>QC</th>
                <th style={thStyle}>Quarantine Loc</th>
                <th style={thStyle}>Barcode</th>
                <th style={thStyle}>Comments</th>
                {p.isDraft && <th style={thStyle}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {p.grn.items.map(item => {
                const packaging = resolveGRNItemPackagingDisplay(item);
                return (
                <tr key={item.id}>
                  <td style={{ ...tdStyle, fontWeight: 600, color: '#1e293b' }}>
                    {p.resolveVariantName(item.variant_id)}
                  </td>
                  <td style={{ ...tdStyle, color: '#475569' }}>
                    {formatNullableString(item.sku_code) || '—'}
                  </td>
                  <td style={tdStyle}>
                    <GRNItemPackagingQty display={packaging} />
                  </td>
                  <td style={tdStyle}>{p.resolveBatchName(item.variant_id, item.batch_id)}</td>
                  <td style={tdStyle}>{p.resolveLocLabel(item.target_location_id || item.qc_location_id)}</td>
                  <td style={tdStyle}>
                    <span style={{
                      fontSize: '0.7rem', padding: '2px 8px', borderRadius: 999, fontWeight: 600,
                      backgroundColor: item.qc_type === p.QC_TYPE_PASS ? '#dcfce7' : '#fee2e2',
                      color: item.qc_type === p.QC_TYPE_PASS ? '#16a34a' : '#dc2626'
                    }}>
                      {item.qc_type}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    {item.qc_type === p.QC_TYPE_FAIL ? (
                      <span style={{ color: '#dc2626', fontWeight: 600, fontSize: '0.75rem' }}>
                        {formatNullableString((item as any).quarantine_location_id) ? p.resolveLocLabel(String((item as any).quarantine_location_id)) : '—'}
                      </span>
                    ) : (
                      <span style={{ color: '#94a3b8' }}>—</span>
                    )}
                  </td>
                  <td style={tdStyle}>{formatNullableString(item.barcode) || '—'}</td>
                  <td style={{ ...tdStyle, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    title={formatNullableString(item.comments) || undefined}
                  >
                    {formatNullableString(item.comments) || '—'}
                  </td>
                  {p.isDraft && (
                    <td style={tdStyle}>
                      <Button
                        variant="secondary"
                        onClick={() => p.handleRemoveItem(item.id)}
                        style={{
                          padding: '4px 8px',
                          backgroundColor: '#fee2e2',
                          color: '#dc2626',
                          border: '1px solid #fca5a5',
                          fontSize: '0.75rem',
                          borderRadius: '6px',
                          cursor: 'pointer'
                        }}
                      >
                        Remove
                      </Button>
                    </td>
                  )}
                </tr>
              );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{
          padding: '1.5rem', border: '1px dashed #cbd5e1', borderRadius: 8,
          color: '#94a3b8', fontSize: '0.85rem', textAlign: 'center'
        }}>
          No items added to this GRN yet.
        </div>
      )}
    </div>
  );

  return (
    <div style={{ padding: '2rem', fontFamily: 'Inter, system-ui, sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      <BarcodeQRScannerModal
        isOpen={showScanner}
        onClose={() => setShowScanner(false)}
        lookupUrl="/catalogue/variants"
        onScanSuccess={(v) => p.selectVariant(v)}
      />
      <style>{`
        /* Enforce trigger height and prevent wrap */
        [data-select-container="true"] > div:first-of-type > div:first-of-type {
          max-height: 42px !important;
          height: 42px !important;
          overflow: hidden !important;
          white-space: nowrap !important;
          display: flex !important;
          align-items: center !important;
        }
        /* Enforce trigger text wrapper nowrap and ellipsis */
        [data-select-container="true"] > div:first-of-type > div:first-of-type > div:first-of-type {
          white-space: nowrap !important;
          text-overflow: ellipsis !important;
          overflow: hidden !important;
        }
        [data-select-container="true"] > div:first-of-type > div:first-of-type > div:first-of-type * {
          white-space: nowrap !important;
          text-overflow: ellipsis !important;
          overflow: hidden !important;
          display: inline-block !important;
        }
        /* Hide cached external refresh buttons */
        [data-select-container="true"] > button {
          display: none !important;
        }
      `}</style>
      <div style={{
        position: 'sticky', top: 0, backgroundColor: '#fff', zIndex: 50,
        margin: '-2rem -2rem 1.5rem -2rem', padding: '1rem 2rem',
        borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#6b7280', display: 'flex', gap: '0.4rem' }}>
            <span style={{ cursor: 'pointer' }} onClick={p.handleCancelClick}>Inventory</span>
            <span>/</span>
            <span style={{ cursor: 'pointer' }} onClick={p.handleCancelClick}>GRNs</span>
            <span>/</span>
            <span style={{ fontWeight: 600, color: '#111827' }}>{p.grn.id === 0 ? 'New' : p.grn.grn_number}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.25rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
              {p.grn.id === 0 ? 'Create GRN' : p.grn.grn_number}
            </h2>
            {p.grn.id > 0 && (
              <span style={{
                padding: '2px 10px', borderRadius: 999, fontSize: '0.7rem', fontWeight: 700,
                textTransform: 'uppercase',
                backgroundColor: p.isCompleted ? '#dcfce7' : p.isCancelled ? '#fee2e2' : p.isPendingApproval ? '#fef9c3' : '#e0f2fe',
                color: p.isCompleted ? '#16a34a' : p.isCancelled ? '#dc2626' : p.isPendingApproval ? '#ca8a04' : '#0284c7'
              }}>
                {p.grn.status.replace('_', ' ')}
              </span>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <Button variant="secondary" onClick={p.handleCancelClick} disabled={p.saving || p.completing}>
            {p.isLocked ? 'Back' : 'Discard'}
          </Button>

          {p.grn.id === 0 ? (
            <Button variant="primary" onClick={p.handleSaveNewGRN} disabled={p.saving}>
              {p.saving ? 'Creating...' : 'Create GRN'}
            </Button>
          ) : (
            <>
              {p.isDraft && (p.grn.items?.length || 0) > 0 && (
                <Button variant="primary" onClick={p.handleSubmitApproval} disabled={p.completing}>
                  {p.completing ? 'Submitting...' : 'Submit for Approval'}
                </Button>
              )}

              {p.isPendingApproval && (
                <Button variant="primary" onClick={p.handleApprove} disabled={p.completing}>
                  {p.completing ? 'Approving...' : 'Approve'}
                </Button>
              )}

              {(p.isDraft || p.isPendingApproval) && (
                <Button
                  variant="secondary"
                  onClick={p.handleCancel}
                  disabled={p.completing}
                  style={{
                    backgroundColor: '#fee2e2',
                    color: '#dc2626',
                    border: '1px solid #fca5a5'
                  }}
                >
                  {p.completing ? 'Cancelling...' : 'Cancel'}
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {p.isCompleted && (
        <div style={{
          marginBottom: '1.25rem', padding: '0.75rem 1rem', borderRadius: 10,
          backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', fontSize: '0.875rem'
        }}>
          This GRN is approved and read-only.
        </div>
      )}

      {p.isCancelled && (
        <div style={{
          marginBottom: '1.25rem', padding: '0.75rem 1rem', borderRadius: 10,
          backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', fontSize: '0.875rem'
        }}>
          This GRN is cancelled and read-only.
        </div>
      )}

      {p.isPendingApproval && (
        <div style={{
          marginBottom: '1.25rem', padding: '0.75rem 1rem', borderRadius: 10,
          backgroundColor: '#fffbeb', border: '1px solid #fef3c7', color: '#92400e', fontSize: '0.875rem'
        }}>
          This GRN is pending approval. You can still modify its items.
        </div>
      )}

      {/* Top Panels: Supplier/Reference on left, Details on right */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
        <div style={{ backgroundColor: '#fff', padding: '1.25rem', border: '1px solid #e2e8f0', borderRadius: 12 }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Supplier / Reference</div>
          {p.grn.id === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <label style={labelStyle}>GRN Number (optional)</label>
                <Input
                  value={p.headerForm.grn_number}
                  onChange={(e) => p.setHeaderForm({ ...p.headerForm, grn_number: e.target.value })}
                  placeholder="Leave blank to auto-generate"
                  containerStyle={{ marginBottom: 0 }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={labelStyle}>Receipt Source</label>
                  <Select
                    value={p.headerForm.source_mode}
                    onChange={(val) => p.setHeaderForm({ ...p.headerForm, source_mode: val as any })}
                    options={[
                      { value: 'document', label: 'Reference Document' },
                      { value: 'supplier', label: 'Direct Supplier' }
                    ]}
                  />
                </div>
                {p.headerForm.source_mode === 'document' ? (
                  <div>
                    <label style={labelStyle}>Document Type</label>
                    <Select
                      value={p.headerForm.source_document.entity_type}
                      onChange={(val) => p.setHeaderForm({
                        ...p.headerForm,
                        source_document: { ...p.headerForm.source_document, entity_type: val as any }
                      })}
                      options={[
                        { value: 'purchase_order', label: 'Purchase Order' },
                        { value: 'transfer_note', label: 'Transfer Note' }
                      ]}
                    />
                  </div>
                ) : (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label style={labelStyle}>Supplier</label>
                      <button
                        type="button"
                        onClick={() => p.setShowNewSupplierForm(true)}
                        style={{ border: 'none', background: 'none', color: '#3b82f6', fontSize: '0.72rem', cursor: 'pointer', fontWeight: 600 }}
                      >
                        + New
                      </button>
                    </div>
                    {p.showNewSupplierForm ? (
                      <div style={{ border: '1px dashed #cbd5e1', padding: '0.5rem', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.25rem' }}>
                        <Input
                          placeholder="Supplier Name *"
                          value={p.newSupplierName}
                          onChange={(e) => p.setNewSupplierName(e.target.value)}
                          containerStyle={{ marginBottom: 0 }}
                        />
                        <div style={{ display: 'flex', gap: '0.25rem' }}>
                          <button
                            type="button"
                            onClick={p.handleCreateSupplier}
                            disabled={p.creatingSupplier}
                            style={{
                              height: '28px', padding: '0 0.5rem', fontSize: '0.75rem', backgroundColor: '#3b82f6', color: '#fff',
                              border: 'none', borderRadius: '4px', cursor: 'pointer'
                            }}
                          >
                            {p.creatingSupplier ? '...' : 'Save'}
                          </button>
                          <button
                            type="button"
                            onClick={() => p.setShowNewSupplierForm(false)}
                            style={{
                              height: '28px', padding: '0 0.5rem', fontSize: '0.75rem', backgroundColor: '#ef4444', color: '#fff',
                              border: 'none', borderRadius: '4px', cursor: 'pointer'
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <Select
                        value={p.headerForm.supplier_id}
                        onChange={(val) => {
                          const selectedId = String(val);
                          const s = p.suppliers.find(x => String(x.id) === selectedId) || (p.asyncSuppliersMap ? p.asyncSuppliersMap[selectedId] : null);
                          p.setHeaderForm({
                            ...p.headerForm,
                            supplier_id: selectedId,
                            supplier_name: s ? (s.display_name || s.name) : ''
                          });
                        }}
                        async={p.asyncSupplierConfig}
                        options={p.suppliers.map(x => ({ value: String(x.id), label: x.display_name || x.name }))}
                        placeholder="Select supplier..."
                      />
                    )}
                  </div>
                )}
              </div>
              {p.headerForm.source_mode === 'document' && (
                <div>
                  <label style={labelStyle}>Display Document ID</label>
                  <Input
                    value={p.headerForm.source_document.display_entity_id}
                    onChange={(e) => p.setHeaderForm({
                      ...p.headerForm,
                      source_document: {
                        ...p.headerForm.source_document,
                        display_entity_id: e.target.value,
                        entity_id: e.target.value
                      }
                    })}
                    placeholder="e.g. PO-10023"
                    containerStyle={{ marginBottom: 0 }}
                  />
                </div>
              )}
            </div>
          ) : (
            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b' }}>
              {p.resolveSourceLabel(p.grn)}
            </div>
          )}
        </div>
        <div style={{ backgroundColor: '#fff', padding: '1.25rem', border: '1px solid #e2e8f0', borderRadius: 12 }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>GRN Info</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.85rem' }}>
            <div><strong>Status:</strong> {p.grn.status.replace('_', ' ').toUpperCase()}</div>
            <div><strong>Created By:</strong> {(p.grn as any).created_by || 'Platform'}</div>
            <div><strong>Pass Qty:</strong> {p.grn.pass_quantity}</div>
            <div><strong>Fail Qty:</strong> {p.grn.fail_quantity}</div>
          </div>
        </div>
        <div style={{ backgroundColor: '#fff', padding: '1.25rem', border: '1px solid #e2e8f0', borderRadius: 12 }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
            Attachments
          </div>
          <EntityAttachmentsField
            folder={p.grnMediaFolder}
            label="Upload GRN documents / scans"
            value={p.attachmentUrls}
            onChange={(urls) => { void p.handleAttachmentChange(urls); }}
            syncing={p.syncingAttachments}
            disabled={p.isLocked}
          />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {p.pendingPOLines && p.pendingPOLines.length > 0 && !p.isLocked && (
          <div style={{
            backgroundColor: '#f0fdf4',
            border: '1px solid #86efac',
            borderRadius: 12,
            padding: '1rem 1.25rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
          }}>
            <div>
              <div style={{ fontWeight: 800, color: '#166534', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>📦 PO Linked: {p.resolveSourceLabel(p.grn)}</span>
                <span style={{ backgroundColor: '#dcfce7', color: '#15803d', padding: '2px 8px', borderRadius: 999, fontSize: '0.75rem' }}>
                  {p.pendingPOLines.length} pending line(s) to receive
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                {p.pendingPOLines.map((line: any, idx: number) => {
                  const pendingQty = Math.max(1, Number(line.ordered_quantity || 0) - Number(line.received_quantity || 0));
                  return (
                    <button
                      key={line.id || idx}
                      type="button"
                      onClick={() => p.handleImportPOLine && p.handleImportPOLine(line)}
                      style={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #86efac',
                        borderRadius: 6,
                        padding: '3px 8px',
                        fontSize: '0.75rem',
                        color: '#15803d',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                      title="Click to pre-fill item form"
                    >
                      +{line.variant_name || line.sku_code || 'Variant'} ({pendingQty} units)
                    </button>
                  );
                })}
              </div>
            </div>
            {p.handleImportAllPOLines && (
              <Button
                variant="primary"
                onClick={p.handleImportAllPOLines}
                disabled={p.addingItem}
                style={{
                  backgroundColor: '#059669',
                  borderColor: '#059669',
                  fontSize: '0.8rem',
                  padding: '0.5rem 1rem',
                  whiteSpace: 'nowrap'
                }}
              >
                {p.addingItem ? 'Importing...' : `Import All (${p.pendingPOLines.length})`}
              </Button>
            )}
          </div>
        )}
        {!p.isLocked && renderAddForm()}
        {renderItemList()}
      </div>
    </div>
  );
};
