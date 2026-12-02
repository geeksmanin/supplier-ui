import React, { useState } from 'react';
import { Button, Input, Select, BarcodeQRScannerModal } from '@geeksman/core-ui';
import type { SelectOption } from '@geeksman/core-ui';
import {
  type GRN,
  type GRNItem,
  type ItemFormData,
  type CatalogueVariant,
  type BatchOption,
  type VariantPacking,
  formatNullableString,
  resolveGRNItemPackagingDisplay
} from './GRNListTypes';
import { GRNItemPackagingQty } from './GRNItemPackagingQty';
import { EntityAttachmentsField } from './EntityAttachmentsField';

type QCType = 'pass' | 'fail';

export interface GRNItemsPageMobileProps {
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
  selectedPackingKey: string;
  updateSelectedPacking: (key: string) => void;
  matrixCounts?: Record<string, number>;
  visibleMultipliers?: { key: string; name: string; size: number }[];
  updateMatrixCount?: (key: string, count: number) => void;
  computedTotalUnits?: number;
  computedFinalQuantity: number;
  quantityLabelSuffix: string;
  resolveLocLabel: (val: string) => string;
  resolveBatchName: (variantId: string, batchId: GRNItem['batch_id']) => string;
  resolveVariantName: (variantId: string) => string;
  resolveSourceLabel: (g: GRN) => string;
  QC_TYPE_PASS: string;
  QC_TYPE_FAIL: string;
  GRN_STATUS_COMPLETED: string;
  justSubmitted?: boolean;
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

export const GRNItemsPageMobile: React.FC<GRNItemsPageMobileProps> = (p) => {
  const [showScanner, setShowScanner] = useState(false);
  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem'
  };

  // StaffLayout already reserves ~80px for the floating bottom nav.
  const mobileBottomNavClearance = 'calc(80px + env(safe-area-inset-bottom, 0px))';

  const renderReceiptItems = () => (
    <div style={{
      padding: '1rem', border: '1px solid #e2e8f0', borderRadius: 12,
      backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '0.75rem',
      marginBottom: '1rem'
    }}>
      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1e293b' }}>
        Receipt items ({p.grn.items?.length || 0})
      </div>
      {p.grn.items && p.grn.items.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {p.grn.items.map((item) => {
            const packaging = resolveGRNItemPackagingDisplay(item);
            return (
              <div
                key={item.id}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: 10,
                  padding: '0.75rem',
                  backgroundColor: '#f8fafc'
                }}
              >
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem' }}>
                  {p.resolveVariantName(item.variant_id)}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.35rem 0.75rem', fontSize: '0.75rem', color: '#475569' }}>
                  <div><strong>SKU:</strong> {formatNullableString(item.sku_code) || '—'}</div>
                  <div style={{ textAlign: 'right' }}>
                    <GRNItemPackagingQty display={packaging} compact align="right" />
                  </div>
                  <div><strong>Batch:</strong> {p.resolveBatchName(item.variant_id, item.batch_id)}</div>
                  <div><strong>Loc:</strong> {p.resolveLocLabel(item.target_location_id || item.qc_location_id)}</div>
                  {item.qc_type === p.QC_TYPE_FAIL && (
                    <div style={{ gridColumn: 'span 2', color: '#dc2626' }}>
                      <strong>Quarantine Loc:</strong> {formatNullableString((item as any).quarantine_location_id) ? p.resolveLocLabel(String((item as any).quarantine_location_id)) : '—'}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                  <span style={{
                    fontSize: '0.65rem', padding: '2px 8px', borderRadius: 999, fontWeight: 600,
                    backgroundColor: item.qc_type === p.QC_TYPE_PASS ? '#dcfce7' : '#fee2e2',
                    color: item.qc_type === p.QC_TYPE_PASS ? '#16a34a' : '#dc2626'
                  }}>
                    {item.qc_type}
                  </span>
                  {p.isDraft && (
                    <Button
                      variant="secondary"
                      onClick={() => p.handleRemoveItem(item.id)}
                      style={{
                        padding: '4px 8px',
                        backgroundColor: '#fee2e2',
                        color: '#dc2626',
                        border: '1px solid #fca5a5',
                        fontSize: '0.7rem',
                        borderRadius: '6px'
                      }}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{
          padding: '1.25rem', border: '1px dashed #cbd5e1', borderRadius: 8,
          color: '#94a3b8', fontSize: '0.8rem', textAlign: 'center'
        }}>
          No items added yet.
        </div>
      )}
    </div>
  );

  return (
    <div style={{
      padding: '1rem',
      paddingBottom: mobileBottomNavClearance,
      fontFamily: 'Inter, system-ui, sans-serif',
      background: '#f8fafc',
      minHeight: '100%',
      boxSizing: 'border-box'
    }}>
      <div style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
            {p.grn.grn_number}
          </h2>
          <span style={{
            padding: '2px 10px', borderRadius: 999, fontSize: '0.65rem', fontWeight: 700,
            textTransform: 'uppercase',
            backgroundColor: p.isCompleted ? '#dcfce7' : p.isCancelled ? '#fee2e2' : p.isPendingApproval ? '#fef9c3' : '#e0f2fe',
            color: p.isCompleted ? '#16a34a' : p.isCancelled ? '#dc2626' : p.isPendingApproval ? '#ca8a04' : '#0284c7'
          }}>
            {p.grn.status.replace('_', ' ')}
          </span>
        </div>
        <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 4 }}>
          Source: {p.resolveSourceLabel(p.grn)}
        </div>
      </div>

      <div style={{
        marginBottom: '1rem', backgroundColor: '#fff', padding: '1rem',
        border: '1px solid #e2e8f0', borderRadius: 12
      }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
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

      {p.isCompleted && (
        <div style={{
          marginBottom: '1rem', padding: '0.75rem', borderRadius: 10,
          backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', fontSize: '0.8rem'
        }}>
          This GRN is approved and read-only.
        </div>
      )}

      {p.isCancelled && (
        <div style={{
          marginBottom: '1rem', padding: '0.75rem', borderRadius: 10,
          backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', fontSize: '0.8rem'
        }}>
          This GRN is cancelled and read-only.
        </div>
      )}

      {p.isPendingApproval && (
        <div style={{
          marginBottom: '1rem', padding: '0.75rem', borderRadius: 10,
          backgroundColor: '#fffbeb', border: '1px solid #fef3c7', color: '#92400e', fontSize: '0.8rem'
        }}>
          This GRN is pending approval. You can still modify its items.
        </div>
      )}

      {p.pendingPOLines && p.pendingPOLines.length > 0 && p.isDraft && (
        <div style={{
          marginBottom: '1rem',
          backgroundColor: '#f0fdf4',
          border: '1px solid #bbf7d0',
          borderRadius: 12,
          padding: '0.85rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, color: '#166534', fontSize: '0.8rem' }}>
              Pending PO Items ({p.pendingPOLines.length})
            </span>
            {p.handleImportAllPOLines && (
              <Button
                variant="primary"
                onClick={p.handleImportAllPOLines}
                disabled={p.addingItem}
                style={{ fontSize: '0.7rem', padding: '3px 8px', backgroundColor: '#059669', borderColor: '#059669' }}
              >
                Import All
              </Button>
            )}
          </div>
          <div style={{ fontSize: '0.72rem', color: '#15803d' }}>
            Tap an item below to pre-fill the receipt form:
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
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
                    padding: '4px 8px',
                    fontSize: '0.7rem',
                    color: '#14532d',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  +{line.variant_name || line.sku_code || 'Line'} ({pendingQty})
                </button>
              );
            })}
          </div>
        </div>
      )}

      {renderReceiptItems()}

      <BarcodeQRScannerModal
        isOpen={showScanner}
        onClose={() => setShowScanner(false)}
        lookupUrl="/catalogue/variants"
        onScanSuccess={(v) => {
          p.selectVariant(v);
        }}
      />
      {p.isDraft && (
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
      )}

      {p.isLocked && (
        <div style={{ marginTop: '1rem' }}>
          <Button variant="secondary" onClick={p.handleCancelClick} style={{ width: '100%' }}>
            Back to list
          </Button>
        </div>
      )}

      {!p.isLocked && (
        <div style={{
          marginTop: '1.25rem',
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: 12,
          padding: '0.85rem 1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
        }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button variant="secondary" onClick={p.handleCancelClick} style={{ flex: 1 }}>
              Back
            </Button>

            {p.isDraft && (
              <Button
                variant="primary"
                onClick={p.handleSubmitApproval}
                disabled={p.completing || !(p.grn.items?.length)}
                style={{ flex: 2 }}
              >
                {p.completing ? 'Submitting...' : 'Submit Approval'}
              </Button>
            )}

            {p.isPendingApproval && !p.justSubmitted && (
              <Button
                variant="primary"
                onClick={p.handleApprove}
                disabled={p.completing}
                style={{ flex: 2 }}
              >
                {p.completing ? 'Approving...' : 'Approve'}
              </Button>
            )}

            {p.isPendingApproval && p.justSubmitted && (
              <div style={{
                flex: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.8rem',
                color: '#64748b',
                fontStyle: 'italic'
              }}>
                ✓ Sent for approval
              </div>
            )}
          </div>

          <Button
            variant="secondary"
            onClick={p.handleCancel}
            disabled={p.completing}
            style={{
              width: '100%',
              backgroundColor: '#fee2e2',
              color: '#dc2626',
              border: '1px solid #fca5a5'
            }}
          >
            {p.completing ? 'Cancelling...' : 'Cancel GRN'}
          </Button>
        </div>
      )}
    </div>
  );
};
