import React from 'react';
import { Button, Select, ConfirmModal, BranchTeamStaffPicker, SeriesSelectorPill } from '@geeksman/core-ui';
import { OrganisationSelect } from '@geeksman/contacts';
import { RefreshCw, Pencil, ExternalLink, ArrowLeft, PackageCheck } from 'lucide-react';
import { EntityAttachmentsField } from '../EntityAttachmentsField';
import { LineItemDetailsModal } from '../LineItemDetailsModal';
import { PO_MEDIA_FOLDER } from '../../utils/entityAttachments';
import type { usePurchaseOrderForm } from '../../hooks/usePurchaseOrderForm';
import { PurchaseOrderDesktopLinesSection } from './PurchaseOrderDesktopLinesSection';
import './PurchaseOrderFormPage.css';

export interface PurchaseOrderFormDesktopProps {
  form: ReturnType<typeof usePurchaseOrderForm>;
  onSwitchToFast?: () => void;
}

export const PurchaseOrderFormPageDesktop: React.FC<PurchaseOrderFormDesktopProps> = ({ form, onSwitchToFast }) => {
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
    orderDate,
    setOrderDate,
    items,
    isLocked,
    setIsDirty,
    actionLoading,
    showCloseConfirm,
    setShowCloseConfirm,
    showDiscardConfirm,
    setShowDiscardConfirm,
    showReceiveConfirm,
    setShowReceiveConfirm,
    receiveLocationId,
    setReceiveLocationId,
    locationsOptions,
    attachmentUrls,
    syncingAttachments,
    selectedItemForDetails,
    setSelectedItemForDetails,
    grandTotal,
    generatePONumber,
    handleSupplierSelect,
    handleCreateSupplierInGeeksmanTab,
    handleEditItem,
    handleCancel,
    performNavigateBack,
    handleApprove,
    handleClosePO,
    requestClosePO,
    requestMarkAsFullyReceived,
    handleMarkAsFullyReceived,
    handleAttachmentChange,
    handleSubmit,
    documentSeries,
  } = form;

  return (
    <>
      <div className="po-page">
        <div className="po-header-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <button type="button" onClick={handleCancel} className="po-back-btn" title="Back to Purchase Orders List">
              <ArrowLeft size={18} />
            </button>
            <div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                <span>Inventory</span>
                <span>/</span>
                <span style={{ cursor: 'pointer' }} onClick={handleCancel}>Purchase Orders</span>
                <span>/</span>
                <span style={{ fontWeight: 600, color: '#0f172a' }}>{purchaseOrderNumber || 'New PO'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.25rem' }}>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                  {isNew ? 'New Purchase Order' : (purchaseOrderNumber || `Purchase Order #${id}`)}
                </h2>
                <span style={{ backgroundColor: '#e0f2fe', color: '#0369a1', padding: '0.2rem 0.6rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>
                  {status}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            {isViewMode ? (
              <>
                {status === 'DRAFT' && (
                  <Button variant="primary" onClick={() => navigate(`/purchase-orders/${id}/edit${window.location.search}`)} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Pencil size={15} /> Edit PO
                  </Button>
                )}
                {status === 'DRAFT' && (
                  <Button variant="secondary" onClick={handleApprove} disabled={actionLoading}>Approve</Button>
                )}
                {(status === 'APPROVED' || status === 'REACHED') && (
                  <Button variant="primary" onClick={requestMarkAsFullyReceived} disabled={actionLoading} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: '#7c3aed', borderColor: '#7c3aed' }}>
                    <PackageCheck size={15} /> Mark as Fully Received
                  </Button>
                )}
                {(status === 'APPROVED' || status === 'REACHED' || status === 'RECEIVED') && (
                  <Button variant="primary" onClick={() => navigate(`/inventory-grn/new?source_type=purchase_order&po_id=${id}&source_number=${encodeURIComponent(purchaseOrderNumber)}&supplier_id=${supplierId || ''}`)} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: '#059669', borderColor: '#059669' }}>
                    <PackageCheck size={15} /> Receive via GRN
                  </Button>
                )}
                {status !== 'CLOSED' && (
                  <Button variant="secondary" onClick={requestClosePO} disabled={actionLoading}>Close</Button>
                )}
              </>
            ) : (
              <>
                <Button variant="secondary" onClick={handleCancel}>{isEditRoute ? 'Cancel' : 'Discard'}</Button>
                {isEdit && status === 'DRAFT' && (
                  <Button variant="secondary" onClick={handleApprove} disabled={actionLoading}>Approve</Button>
                )}
                {isNew && onSwitchToFast && (
                  <Button variant="secondary" onClick={onSwitchToFast} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#2563eb', fontWeight: 700 }}>
                    ⚡ Fast Entry
                  </Button>
                )}
                <Button variant="primary" onClick={handleSubmit} disabled={isLocked}>Save Purchase Order</Button>
              </>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.25rem' }}>
            <div className="po-card">
              <div className="po-section-title">SUPPLIER & REFERENCE</div>
              <div style={{ marginBottom: '0.85rem' }}>
                <BranchTeamStaffPicker
                  branchCode={businessCode}
                  onBranchChange={(val) => { setBusinessCode(val); setIsDirty(true); }}
                  showTeam={false}
                  showStaff={false}
                  disabled={isLocked}
                  layout="horizontal"
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr 1fr', gap: '0.85rem', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <label className="po-field-label" style={{ margin: 0 }}>Supplier / Vendor *</label>
                    {supplierId && (
                      <button
                        type="button"
                        onClick={() => navigate(`/contacts-organisations/${supplierId}/360`)}
                        style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: 0 }}
                      >
                        <ExternalLink size={12} /> Visit Organisation
                      </button>
                    )}
                  </div>
                  <OrganisationSelect
                    value={supplierId}
                    onChange={(val, org) => handleSupplierSelect(val, org)}
                    baseFilter={{ organisationType: 'supplier', status: 'ACTIVE' }}
                    variant="form"
                    showPreview
                    disabled={isLocked}
                    placeholder="Select supplier..."
                    clearable
                    onCreateNew={(term) => handleCreateSupplierInGeeksmanTab(term)}
                  />
                </div>

                <div>
                  <label className="po-field-label">PO Number {!isEdit && documentSeries?.selectedSeries ? '' : '*'}</label>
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
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <input
                      type="text"
                      required={isEdit || !documentSeries?.selectedSeries}
                      placeholder={!isEdit && documentSeries?.selectedSeries ? `Auto (${documentSeries.selectedSeries.next_preview || documentSeries.selectedSeries.series_code})` : 'Auto or manual PO number'}
                      value={purchaseOrderNumber}
                      onChange={(e) => { setPurchaseOrderNumber(e.target.value); setIsDirty(true); }}
                      className="po-input"
                      style={{ flex: 1 }}
                      disabled={isEdit || isLocked}
                    />
                    {!isEdit && !isLocked && (
                      <Button type="button" variant="secondary" onClick={generatePONumber} style={{ padding: '0.4rem 0.6rem' }} title="Auto-generate">
                        <RefreshCw size={14} />
                      </Button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="po-field-label">Order Date</label>
                  <input
                    type="date"
                    value={orderDate}
                    onChange={(e) => { setOrderDate(e.target.value); setIsDirty(true); }}
                    className="po-input"
                    disabled={isLocked}
                  />
                </div>
              </div>
            </div>

            <div className="po-card">
              <div className="po-section-title">PO SUMMARY INFO</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem', fontSize: '0.875rem' }}>
                <div><span style={{ color: '#64748b' }}>Status: </span><strong style={{ color: '#0f172a' }}>{status}</strong></div>
                <div><span style={{ color: '#64748b' }}>Created By: </span><strong style={{ color: '#0f172a' }}>Admin User</strong></div>
                <div><span style={{ color: '#64748b' }}>Total Line Items: </span><strong style={{ color: '#0f172a' }}>{items.length} items</strong></div>
                <div>
                  <span style={{ color: '#64748b' }}>Grand Total: </span>
                  <strong style={{ color: '#2563eb', fontSize: '1.1rem' }}>
                    ₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          <PurchaseOrderDesktopLinesSection form={form} />

          <div className="po-card">
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 0.85rem 0', color: '#0f172a' }}>Attachments</h3>
            <EntityAttachmentsField
              folder={PO_MEDIA_FOLDER}
              label="Upload PO documents / scans"
              value={attachmentUrls}
              onChange={(urls) => { void handleAttachmentChange(urls); }}
              syncing={syncingAttachments}
              showNudge={!isEdit}
            />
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
        message="This will close the purchase order permanently. Remaining unordered quantity will be cancelled. This cannot be undone."
        confirmText={actionLoading ? 'Closing...' : 'Close PO'}
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleClosePO}
        onCancel={() => setShowCloseConfirm(false)}
      />

      <LineItemDetailsModal
        key={selectedItemForDetails?.item?.id || selectedItemForDetails?.item?.variant_id || 'line-detail'}
        isOpen={!!selectedItemForDetails}
        onClose={() => setSelectedItemForDetails(null)}
        item={selectedItemForDetails?.item || null}
        itemIndex={selectedItemForDetails?.index}
        isLocked={isLocked}
        onEdit={(_it, idx) => {
          if (idx !== undefined) handleEditItem(idx);
        }}
      />

      {showReceiveConfirm && (
        <div className="po-modal-backdrop">
          <div className="po-modal-panel">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <PackageCheck size={20} style={{ color: '#7c3aed' }} /> Mark as Fully Received
            </h3>
            <p style={{ fontSize: '0.875rem', color: '#475569', margin: '0 0 1.25rem 0' }}>
              All pending line quantities will be marked as received and stock will be posted to the destination location.
            </p>
            <div style={{ marginBottom: '1.25rem' }}>
              <label className="po-field-label">Destination Storage / Warehouse Location *</label>
              <Select
                value={receiveLocationId}
                onChange={(val) => setReceiveLocationId(String(val))}
                options={locationsOptions.length > 0 ? locationsOptions : [{ value: 'loc_delhi_wh', label: 'Delhi Central Warehouse (WH-DEL-01)' }]}
                placeholder="Select destination location..."
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <Button variant="secondary" onClick={() => setShowReceiveConfirm(false)}>Cancel</Button>
              <Button variant="primary" onClick={handleMarkAsFullyReceived} disabled={actionLoading || !receiveLocationId.trim()} style={{ backgroundColor: '#7c3aed', borderColor: '#7c3aed' }}>
                {actionLoading ? 'Receiving...' : 'Confirm & Receive'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
