import React from 'react';
import { Button, Select, ConfirmModal, resolveMediaUrl, BranchTeamStaffPicker, SeriesSelectorPill } from '@geeksman/core-ui';
import { OrganisationSelect } from '@geeksman/contacts';
import { ArrowLeft, Plus, Trash2, RefreshCw, Eye, Pencil, ExternalLink, Package, PackageCheck } from 'lucide-react';
import { EntityAttachmentsField } from '../EntityAttachmentsField';
import { LineItemDetailsModal } from '../LineItemDetailsModal';
import { PO_MEDIA_FOLDER } from '../../utils/entityAttachments';
import {
  DEFAULT_PACKING,
  buildPackagingKey,
  formatPackingLabel,
  packingKeyOf,
  type usePurchaseOrderForm,
} from '../../hooks/usePurchaseOrderForm';
import './PurchaseOrderFormPage.css';

export interface PurchaseOrderFormMobileProps {
  form: ReturnType<typeof usePurchaseOrderForm>;
  onSwitchToFast?: () => void;
}

export const PurchaseOrderFormPageMobile: React.FC<PurchaseOrderFormMobileProps> = ({ form }) => {
  const {
    id,
    navigate,
    isEditRoute,
    isNew,
    isViewMode,
    isEdit,
    purchaseOrderNumber,
    setPurchaseOrderNumber,
    businessCode,
    setBusinessCode,
    supplierId,
    status,
    setStatus,
    orderDate,
    setOrderDate,
    items,
    variants,
    loadVariants,
    packingsByVariant,
    isLocked,
    setIsDirty,
    actionLoading,
    showCloseConfirm,
    setShowCloseConfirm,
    showDiscardConfirm,
    setShowDiscardConfirm,
    attachmentUrls,
    syncingAttachments,
    selectedItemForDetails,
    setSelectedItemForDetails,
    grandTotal,
    generatePONumber,
    handleSupplierSelect,
    handleCreateSupplierInGeeksmanTab,
    handleMobileAddItem,
    handleMobileItemChange,
    handlePackagingSelect,
    handleRemoveItem,
    handleCancel,
    performNavigateBack,
    handleApprove,
    handleClosePO,
    requestClosePO,
    handleAttachmentChange,
    handleSubmit,
    documentSeries,
  } = form;

  return (
    <>
      <div className="po-mobile-page">
        <div className="po-header-bar po-mobile-header">
          <button type="button" onClick={handleCancel} className="po-mobile-back-btn">
            <ArrowLeft size={22} />
          </button>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h2 className="po-mobile-title">
              {isNew ? 'Create Purchase Order' : isViewMode ? (purchaseOrderNumber || `Purchase Order #${id}`) : 'Edit Purchase Order'}
            </h2>
            <span className="po-mobile-subtitle">WMS Procurement Intake</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="po-mobile-form">
          <div className="po-card">
            <h3 className="po-mobile-section-title">
              Purchase Order Details
            </h3>
            <div style={{ marginBottom: '1rem' }}>
              <BranchTeamStaffPicker
                branchCode={businessCode}
                onBranchChange={(val) => { setBusinessCode(val); setIsDirty(true); }}
                showTeam={false}
                showStaff={false}
                disabled={isLocked}
                layout="vertical"
              />
            </div>
            <div className="po-mobile-stack" style={{ textAlign: 'left' }}>
              <div>
                <label className="po-field-label">Purchase Order Number {!isEdit && documentSeries?.selectedSeries ? '' : '*'}</label>
                {!isEdit && !isLocked && documentSeries && documentSeries.seriesList.length > 0 && (
                  <div style={{ marginBottom: '0.35rem' }}>
                    <SeriesSelectorPill
                      seriesList={documentSeries.seriesList}
                      selectedSeriesId={documentSeries.selectedSeriesId}
                      selectedSeriesCode={documentSeries.selectedSeriesCode}
                      nextPreview={documentSeries.nextPreview}
                      onSelectSeries={(s) => documentSeries.selectSeriesById(s.id)}
                      compact
                    />
                  </div>
                )}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input type="text" required={isEdit || !documentSeries?.selectedSeries} placeholder={!isEdit && documentSeries?.selectedSeries ? `Auto (${documentSeries.selectedSeries.next_preview || documentSeries.selectedSeries.series_code})` : 'PO number'} value={purchaseOrderNumber} onChange={(e) => { setPurchaseOrderNumber(e.target.value); setIsDirty(true); }} className="po-input" style={{ flex: 1 }} disabled={isEdit || isLocked} />
                  {!isEdit && !isLocked && (
                    <Button type="button" variant="secondary" onClick={generatePONumber}><RefreshCw size={16} /></Button>
                  )}
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <label className="po-field-label" style={{ margin: 0 }}>Supplier / Vendor *</label>
                  {supplierId && (
                    <button type="button" onClick={() => navigate(`/contacts-organisations/${supplierId}/360`)} style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: '0.75rem', fontWeight: 600, padding: 0 }}>
                      <ExternalLink size={12} /> Visit
                    </button>
                  )}
                </div>
                <OrganisationSelect
                  value={supplierId}
                  onChange={(val, org) => handleSupplierSelect(val, org)}
                  baseFilter={{ organisationType: 'supplier', status: 'ACTIVE' }}
                  variant="form"
                  disabled={isLocked}
                  placeholder="Select supplier..."
                  clearable
                  onCreateNew={(term) => handleCreateSupplierInGeeksmanTab(term)}
                />
              </div>

              <div>
                <label className="po-field-label">Order Date</label>
                <input type="date" value={orderDate} onChange={(e) => { setOrderDate(e.target.value); setIsDirty(true); }} className="po-input" disabled={isLocked} />
              </div>

              <div>
                <label className="po-field-label">Status</label>
                <Select
                  value={status}
                  onChange={(val) => { setStatus(String(val)); setIsDirty(true); }}
                  disabled={isLocked}
                  options={[
                    { value: 'DRAFT', label: 'Draft' },
                    { value: 'APPROVED', label: 'Approved' },
                    { value: 'REACHED', label: 'Reached' },
                    { value: 'RECEIVED', label: 'Received' },
                    { value: 'CLOSED', label: 'Closed' },
                  ]}
                />
              </div>
            </div>
          </div>

          <div className="po-card po-mobile-summary-card">
            <div className="po-mobile-row-between">
              <div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>Grand Total ({items.length} items)</div>
                <div className="po-mobile-summary-total">
                  ₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
              </div>
              {!isLocked && (
                <Button type="button" variant="primary" onClick={handleMobileAddItem} style={{ fontSize: '0.8rem', padding: '0.5rem 0.85rem' }}>
                  <Plus size={16} /> Add Item
                </Button>
              )}
            </div>
          </div>

          <div className="po-card">
            <h3 className="po-mobile-section-title">
              Line Items ({items.length})
            </h3>
            {items.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem', color: '#64748b', fontSize: '0.85rem' }}>
                No line items added yet. Click "+ Add Item" above.
              </div>
            ) : (
              <div className="po-mobile-stack">
                {items.map((item, index) => (
                  <div
                    key={item.id || `${item.variant_id}-${item.packaging_name || DEFAULT_PACKING.name}-${item.packaging_size}-${index}`}
                    onClick={() => setSelectedItemForDetails({ item, index })}
                    className="po-mobile-line-card"
                  >
                    <div className="po-mobile-row-between">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>Line Item #{index + 1}</span>
                        <button type="button" onClick={(e) => { e.stopPropagation(); setSelectedItemForDetails({ item, index }); }} style={{ background: '#eff6ff', border: '1px solid #bfdbfe', color: '#2563eb', padding: '0.2rem 0.45rem', borderRadius: '6px', fontSize: '0.72rem', fontWeight: 600 }}>
                          <Eye size={12} /> Details
                        </button>
                      </div>
                      {!isLocked && (
                        <button type="button" onClick={(e) => { e.stopPropagation(); handleRemoveItem(index); }} style={{ background: 'none', border: 'none', color: '#ef4444', padding: '0.2rem' }}>
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>

                    {item.variant_id ? (
                      <div onClick={() => navigate(`/variants/${item.variant_id}`)} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', backgroundColor: '#ffffff', padding: '0.45rem 0.6rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        {item.image_url ? (
                          <img src={resolveMediaUrl(item.image_url)} alt="" style={{ width: '36px', height: '36px', borderRadius: '6px', objectFit: 'cover' }} />
                        ) : (
                          <Package size={18} color="#94a3b8" />
                        )}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#2563eb' }}>{item.variant_name || `Variant #${item.variant_id}`}</div>
                          <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{item.sku_code}</div>
                        </div>
                      </div>
                    ) : null}

                    <div>
                      <label className="po-field-label">Product Variant</label>
                      <Select
                        value={String(item.variant_id || '')}
                        onChange={(val) => {
                          const selectedVal = Array.isArray(val) ? val[0] : val;
                          void handleMobileItemChange(index, 'variant_id', selectedVal);
                        }}
                        disabled={isLocked}
                        placeholder="Type SKU or name to search..."
                        clearable
                        options={variants.map((v) => ({ value: String(v.id), label: `${v.name} (${v.sku})` }))}
                      />
                    </div>

                    <div className="po-mobile-grid-2">
                      <div>
                        <label className="po-field-label">Pack Qty</label>
                        <input type="number" min={1} value={item.pack_qty} onChange={(e) => { void handleMobileItemChange(index, 'pack_qty', Math.max(1, Number(e.target.value))); }} className="po-input" disabled={isLocked} />
                      </div>
                      <div>
                        <label className="po-field-label">Unit Price (₹)</label>
                        <input type="number" min={0} step={0.01} value={item.unit_cost} onChange={(e) => { void handleMobileItemChange(index, 'unit_cost', Number(e.target.value)); }} className="po-input" disabled={isLocked} />
                      </div>
                    </div>

                    <div>
                      <label className="po-field-label">Packaging</label>
                      <Select
                        value={packingKeyOf(item)}
                        onChange={(val) => handlePackagingSelect(index, String(Array.isArray(val) ? val[0] : val || ''))}
                        disabled={isLocked || !item.variant_id}
                        options={(packingsByVariant[String(item.variant_id)] || [DEFAULT_PACKING]).map((p) => ({
                          value: buildPackagingKey(p.name, p.size),
                          label: formatPackingLabel(p),
                        }))}
                      />
                    </div>

                    <div className="po-mobile-line-footer">
                      <span style={{ fontSize: '0.8rem', color: '#475569' }}>Line Total:</span>
                      <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>₹{(item.line_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="po-card">
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 0.85rem 0', color: '#0f172a' }}>Attachments</h3>
            <EntityAttachmentsField
              folder={PO_MEDIA_FOLDER}
              label="Upload PO documents / scans"
              value={attachmentUrls}
              onChange={(urls) => { void handleAttachmentChange(urls); }}
              syncing={syncingAttachments}
              showNudge={!isEdit}
              disabled={isLocked}
            />
          </div>

          <div className="po-mobile-bottom-bar">
            {isViewMode ? (
              <>
                <Button variant="secondary" style={{ flex: 1 }} onClick={() => navigate(`/purchase-orders${window.location.search}`)}>Back</Button>
                {status === 'DRAFT' && (
                  <Button variant="primary" style={{ flex: 2 }} onClick={() => navigate(`/purchase-orders/${id}/edit${window.location.search}`)}>
                    <Pencil size={15} /> Edit PO
                  </Button>
                )}
                {status === 'DRAFT' && (
                  <Button variant="secondary" style={{ flex: 1 }} onClick={handleApprove} disabled={actionLoading}>Approve</Button>
                )}
                {(status === 'APPROVED' || status === 'REACHED' || status === 'RECEIVED') && (
                  <Button variant="primary" style={{ flex: 2, backgroundColor: '#059669', borderColor: '#059669' }} onClick={() => navigate(`/inventory-grn/new?source_type=purchase_order&po_id=${id}&source_number=${encodeURIComponent(purchaseOrderNumber)}&supplier_id=${supplierId || ''}`)}>
                    <PackageCheck size={15} /> Receive
                  </Button>
                )}
                {status !== 'CLOSED' && (
                  <Button variant="secondary" style={{ flex: 1 }} onClick={requestClosePO} disabled={actionLoading}>Close</Button>
                )}
              </>
            ) : (
              <>
                <Button variant="secondary" style={{ flex: 1 }} onClick={handleCancel}>{isEditRoute ? 'Cancel' : 'Discard'}</Button>
                {isEdit && status === 'DRAFT' && (
                  <Button variant="primary" style={{ flex: 1 }} onClick={handleApprove} disabled={actionLoading}>Approve</Button>
                )}
                <Button variant="primary" style={{ flex: 2 }} onClick={handleSubmit} disabled={isLocked}>Save PO</Button>
              </>
            )}
          </div>
        </form>
      </div>

      <ConfirmModal
        isOpen={showDiscardConfirm}
        title="Discard changes?"
        message="You have unsaved changes to this purchase order. Are you sure you want to leave?"
        confirmText="Discard"
        cancelText="Keep editing"
        variant="danger"
        onConfirm={performNavigateBack}
        onCancel={() => setShowDiscardConfirm(false)}
      />

      <ConfirmModal
        isOpen={showCloseConfirm}
        title="Close purchase order?"
        message="This will close the purchase order permanently."
        confirmText={actionLoading ? 'Closing...' : 'Close PO'}
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleClosePO}
        onCancel={() => setShowCloseConfirm(false)}
      />

      <LineItemDetailsModal
        key={selectedItemForDetails?.item?.id || selectedItemForDetails?.item?.variant_id || 'line-detail-mobile'}
        isOpen={!!selectedItemForDetails}
        onClose={() => setSelectedItemForDetails(null)}
        item={selectedItemForDetails?.item || null}
        itemIndex={selectedItemForDetails?.index}
        isLocked={isLocked}
      />
    </>
  );
};
