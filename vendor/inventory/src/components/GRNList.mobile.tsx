import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { SelectOption, EmptyBoxIllustration, PlusIcon, ChevronUpIcon } from '@geeksman/core-ui';
import {
  GRN,
  GRNListMobileProps,
  SOURCE_ENTITY_TYPE_PURCHASE_ORDER,
  GRN_STATUS_DRAFT,
  GRN_STATUS_COMPLETED,
  formatNullableString,
  formatNullableTime,
} from './GRNListTypes';
export type { GRNListMobileProps };
import { GRNListRowMenu } from './GRNListRowMenu';
import { GRNCreateDrawerMobile } from './GRNCreateDrawer.mobile';
import { GRNDetailDrawerMobile } from './GRNDetailDrawer.mobile';

// DelayBackdrop removed to keep presentation view pure

export const GRNListMobile: React.FC<GRNListMobileProps> = ({
  data,
  total,
  loading,
  searchVal,
  completingId,
  openCreateFlow,
  openGrnDetail,
  handleCompleteGRN,
  showSidebar,
  closeSidebar,
  sidebarMode,
  activeGrn,
  saving,
  addingItem,
  headerForm,
  setHeaderForm,
  itemForm,
  setItemForm,
  handleCreateHeader,
  handleAddItem,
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
  suppliers,
  purchaseOrders = [],
  showNewSupplierForm,
  setShowNewSupplierForm,
  newSupplierName,
  setNewSupplierName,
  newSupplierCode,
  setNewSupplierCode,
  newSupplierPhone,
  setNewSupplierPhone,
  newSupplierEmail,
  setNewSupplierEmail,
  creatingSupplier,
  handleCreateSupplier,
  resolveLocLabel,
  resolveBatchName,
  resolveVariantName,
  fetchVariants,
  handleSubmitGRN,
  supplierSelectConfig,
  suppliersMap,
  attachmentUrls,
  handleAttachmentChange,
  syncingAttachments,
}) => {
  const showB2T = data.length > 5;
  const [variantSearch, setVariantSearch] = useState('');

  const scrollToTop = () => {
    const container = document.querySelector('main > div');
    if (container) {
      container.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const resolveSourceLabel = (row: GRN): string => {
    if (row.source_document) {
      const type = row.source_document.entity_type === SOURCE_ENTITY_TYPE_PURCHASE_ORDER ? 'PO' : 'Transfer';
      return `${type}: ${row.source_document.display_entity_id || row.source_document.entity_id}`;
    }
    return row.supplier_name ? `Supplier: ${formatNullableString(row.supplier_name)}` : 'Direct Receipt';
  };

  const sidebarStyles: React.CSSProperties = {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    height: '85vh',
    backgroundColor: '#ffffff',
    borderTopLeftRadius: '24px',
    borderTopRightRadius: '24px',
    boxShadow: '0 -10px 25px rgba(0, 0, 0, 0.15)',
    zIndex: 100000,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    animation: 'slideUp 0.28s cubic-bezier(0.1, 0.9, 0.2, 1) forwards'
  };

  const backdropStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    backdropFilter: 'blur(4px)',
    zIndex: 99999
  };

  const isDraftActive = activeGrn?.status === GRN_STATUS_DRAFT;
  const sidebarTitle = sidebarMode === 'create'
    ? 'Step 1 — GRN Details'
    : isDraftActive
      ? 'Step 2 — Add Items'
      : 'GRN Details';

  return (
    <div style={{ padding: '0.75rem 1rem 100px 1rem', fontFamily: 'Inter, system-ui, sans-serif', minHeight: '80vh', position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
        <span style={{ fontSize: '0.725rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Results: {total} items
        </span>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
                padding: '0.65rem 0.75rem',
                height: 72
              }}
            />
          ))}
        </div>
      ) : data.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3.5rem 1.5rem', textAlign: 'center' }}>
          <EmptyBoxIllustration size={120} style={{ marginBottom: '1.25rem' }} />
          <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#334155' }}>No GRNs found.</span>
          <span style={{ fontSize: '0.775rem', color: '#64748b', marginTop: '0.25rem' }}>Try clearing filters or checking another search keyword</span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {data.map((row) => (
            <div
              key={row.id}
              id={`row-${row.id}`}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
                padding: '0.65rem 0.75rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.45rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', minWidth: 0 }}>
                <button
                  type="button"
                  onClick={() => openGrnDetail(row)}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    textAlign: 'left',
                    color: '#2563eb',
                    fontWeight: 700,
                    fontSize: '0.875rem',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    textUnderlineOffset: '2px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {row.grn_number || `GRN #${row.id}`}
                </button>
                <span style={{
                  backgroundColor: row.status === GRN_STATUS_COMPLETED ? '#dcfce7' : '#fef9c3',
                  color: row.status === GRN_STATUS_COMPLETED ? '#15803d' : '#a16207',
                  padding: '2px 7px',
                  borderRadius: '9999px',
                  fontWeight: 700,
                  fontSize: '0.6rem',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  flexShrink: 0
                }}>
                  {row.status}
                </span>
                <GRNListRowMenu
                  row={row}
                  draftStatus={GRN_STATUS_DRAFT}
                  onAddItems={openGrnDetail}
                  buttonSize={26}
                />
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.25rem 0.65rem',
                fontSize: '0.72rem',
                color: '#475569'
              }}>
                <div style={{ gridColumn: 'span 2', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  <span style={{ color: '#94a3b8', fontWeight: 600, marginRight: 4 }}>Source:</span>
                  {resolveSourceLabel(row)}
                </div>
                <div>
                  <span style={{ color: '#94a3b8', fontWeight: 600, marginRight: 4 }}>Pass Qty:</span>
                  {row.pass_quantity}
                </div>
                <div>
                  <span style={{ color: '#94a3b8', fontWeight: 600, marginRight: 4 }}>Fail Qty:</span>
                  {row.fail_quantity}
                </div>
                <div style={{ gridColumn: 'span 2', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  <span style={{ color: '#94a3b8', fontWeight: 600, marginRight: 4 }}>By:</span>
                  {formatNullableString(row.created_by) || '—'}
                </div>
                <div style={{ gridColumn: 'span 2', fontSize: '0.68rem', color: '#64748b' }}>
                  <span style={{ color: '#94a3b8', fontWeight: 600, marginRight: 4 }}>Created:</span>
                  {formatNullableTime(row.created_at)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Floating Action Button (FAB) */}
      {createPortal(
        <button
          onClick={openCreateFlow}
          aria-label="Create GRN"
          title="Create GRN"
          style={{
            position: 'fixed',
            bottom: '80px',
            right: '20px',
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            backgroundColor: '#3b82f6',
            color: '#ffffff',
            border: 'none',
            boxShadow: '0 4px 10px rgba(59, 130, 246, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 9999
          }}
        >
          <PlusIcon size={20} strokeWidth={2.5} />
        </button>,
        document.body
      )}

      {/* Floating Back to Top (B2T) Button */}
      {showB2T && createPortal(
        <button
          onClick={scrollToTop}
          style={{
            position: 'fixed',
            bottom: '136px',
            right: '20px',
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            backgroundColor: 'rgba(59, 130, 246, 0.15)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 9999,
            color: '#3b82f6',
            animation: 'slideUp 0.2s ease-out'
          }}
        >
          <ChevronUpIcon size={20} strokeWidth={3} />
        </button>,
        document.body
      )}

      {showSidebar && createPortal(
        <>
          <div style={backdropStyles} onClick={closeSidebar} />
          <div style={sidebarStyles}>
            {sidebarMode === 'create' ? (
              <GRNCreateDrawerMobile
                sidebarTitle={sidebarTitle}
                closeSidebar={closeSidebar}
                handleCreateHeader={handleCreateHeader}
                headerForm={headerForm}
                setHeaderForm={setHeaderForm}
                showNewSupplierForm={showNewSupplierForm}
                setShowNewSupplierForm={setShowNewSupplierForm}
                suppliers={suppliers}
                supplierSelectConfig={supplierSelectConfig}
                suppliersMap={suppliersMap}
                newSupplierName={newSupplierName}
                setNewSupplierName={setNewSupplierName}
                newSupplierCode={newSupplierCode}
                setNewSupplierCode={setNewSupplierCode}
                newSupplierPhone={newSupplierPhone}
                setNewSupplierPhone={setNewSupplierPhone}
                newSupplierEmail={newSupplierEmail}
                setNewSupplierEmail={setNewSupplierEmail}
                handleCreateSupplier={handleCreateSupplier}
                creatingSupplier={creatingSupplier}
                saving={saving}
                purchaseOrders={purchaseOrders}
                attachmentUrls={attachmentUrls}
                handleAttachmentChange={handleAttachmentChange}
                syncingAttachments={syncingAttachments}
              />
            ) : sidebarMode === 'detail' && activeGrn ? (
              <GRNDetailDrawerMobile
                activeGrn={activeGrn}
                closeSidebar={closeSidebar}
                itemForm={itemForm}
                setItemForm={setItemForm}
                handleAddItem={handleAddItem}
                addingItem={addingItem}
                locations={locations}
                variantsList={variantsList}
                variantBatches={variantBatches}
                itemPackings={itemPackings}
                selectedPackingKey={selectedPackingKey}
                updateSelectedPacking={updateSelectedPacking}
                computedFinalQuantity={computedFinalQuantity}
                quantityLabelSuffix={quantityLabelSuffix}
                handleVariantChange={handleVariantChange}
                handleCreateBatchOnTheFly={handleCreateBatchOnTheFly}
                setVariantSearch={setVariantSearch}
                resolveVariantName={resolveVariantName}
                resolveBatchName={resolveBatchName}
                resolveLocLabel={resolveLocLabel}
                handleCompleteGRN={handleCompleteGRN}
                handleSubmitGRN={handleSubmitGRN}
                completingId={completingId}
                attachmentUrls={attachmentUrls}
                handleAttachmentChange={handleAttachmentChange}
                syncingAttachments={syncingAttachments}
              />
            ) : null}
          </div>
        </>,
        document.body
      )}

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .modern-spinner {
          border: 3px solid #f1f5f9;
          border-top: 3px solid #3b82f6;
          border-radius: 50%;
          width: 32px;
          height: 32px;
          animation: spin 0.8s linear infinite;
        }
        @keyframes shimmer {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }
        .skeleton-block {
          background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 6px;
        }
      `}</style>
    </div>
  );
};
