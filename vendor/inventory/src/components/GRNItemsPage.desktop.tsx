import React, { useState, useRef } from 'react';
import { Button, Input, Select, BarcodeQRScannerModal } from '@geeksman/core-ui';
import {
  formatNullableString,
  type HeaderFormData,
} from './GRNListTypes';
import { EntityAttachmentsField } from './EntityAttachmentsField';
import type { GRNItemsPageDesktopProps } from './GRNItemsPage.types';
import { GRNItemsAddFormDesktop } from './GRNItemsAddForm.desktop';
import { GRNItemsTableDesktop } from './GRNItemsTable.desktop';

export type { GRNItemsPageDesktopProps } from './GRNItemsPage.types';

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.75rem',
  fontWeight: 600,
  color: '#475569',
  marginBottom: '0.25rem',
};

export const GRNItemsPageDesktop: React.FC<GRNItemsPageDesktopProps> = (p) => {
  const [showScanner, setShowScanner] = useState(false);
  const serialInputRef = useRef<HTMLInputElement>(null);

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
                          const s = p.suppliers.find(x => String(x.id) === selectedId) || (p.extraSuppliersMap ? p.extraSuppliersMap[selectedId] : null);
                          p.setHeaderForm({
                            ...p.headerForm,
                            supplier_id: selectedId,
                            supplier_name: s ? (s.display_name || s.name) : ''
                          });
                        }}
                        async={p.supplierLookupConfig}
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
        {!p.isLocked && (
          <GRNItemsAddFormDesktop
            p={p}
            onOpenScanner={() => setShowScanner(true)}
            serialInputRef={serialInputRef}
          />
        )}
        <GRNItemsTableDesktop p={p} />
      </div>
    </div>
  );
};
