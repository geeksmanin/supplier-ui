import React from 'react';
import { createPortal } from 'react-dom';
import { Button, Input, Select } from '@geeksman/core-ui';
import { BatchesListViewProps, EXPIRY_STATUS_OPTIONS, getExpiryBadge } from './BatchesList.types';
import { BatchCreateModal } from './BatchCreateModal';
import { BatchDetailDrawer } from './BatchDetailDrawer';
import './BatchesList.css';

export const BatchesListMobile: React.FC<BatchesListViewProps> = ({
  data,
  total,
  loading,
  searchVal,
  setSearchVal,
  expiryFilter,
  setExpiryFilter,
  currentPage,
  setCurrentPage,
  pageSize,
  fetchData,
  selectedBatch,
  batchDetail,
  detailLoading,
  openBatchDetail,
  closeBatchDetail,
  handleOpenCreate,
  showModal,
  setShowModal,
  formData,
  setFormData,
  variantsList,
  handleVariantSelect,
  handleSubmit,
}) => {
  return (
    <div className="batches-mobile-page">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <div style={{ flex: 1 }}>
            <Input value={searchVal} onChange={(e) => setSearchVal(e.target.value)} placeholder="Search batch, SKU, bin..." />
          </div>
          <Button variant="secondary" onClick={fetchData}>Refresh</Button>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ flex: 1 }}>
            <Select value={expiryFilter} onChange={(val) => setExpiryFilter(String(val || ''))} options={EXPIRY_STATUS_OPTIONS} />
          </div>
          <span className="batch-section-title" style={{ marginBottom: 0 }}>{total} Lots</span>
        </div>
      </div>

      {loading ? (
        <div className="batch-skeleton-stack">
          <div className="batch-skeleton-bar" />
          <div className="batch-skeleton-bar" />
        </div>
      ) : data.length === 0 ? (
        <div className="batches-empty">No active lots or batches found in stock ledger.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {data.map((batch, index) => {
            const expiryStatus = getExpiryBadge(batch.expiry_date);
            const rowNum = (currentPage - 1) * pageSize + index + 1;
            return (
              <div
                key={batch.rowKey}
                id={`row-${batch.batch_id || rowNum}`}
                onClick={() => openBatchDetail(batch)}
                className="batches-mobile-card"
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="batch-code-mono">#{rowNum} · {batch.batch_code}</span>
                  <span className={expiryStatus.className}>{expiryStatus.label}</span>
                </div>
                <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                  {batch.variant_name || batch.variant_id} {batch.sku_code ? `(${batch.sku_code})` : ''}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
                  <span className="batch-sku-sub">Bin: {batch.location_name || batch.location_id || '-'}</span>
                  <span className="batch-qty-pill">On Hand: {batch.net_balance}</span>
                </div>
                {(batch.purchase_invoice_number || batch.supplier_name) && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }} className="batch-sku-sub">
                    <span>Inv: {batch.purchase_invoice_number || '-'}</span>
                    <span>{batch.supplier_name || ''}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {total > pageSize && (
        <div className="batches-mobile-card" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.75rem' }}>
          <Button variant="secondary" disabled={currentPage === 1} onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}>
            &larr; Prev
          </Button>
          <span className="batch-section-title" style={{ marginBottom: 0 }}>
            Page {currentPage} of {Math.max(1, Math.ceil(total / pageSize))}
          </span>
          <Button variant="secondary" disabled={currentPage >= Math.ceil(total / pageSize)} onClick={() => setCurrentPage(currentPage + 1)}>
            Next &rarr;
          </Button>
        </div>
      )}

      {createPortal(
        <Button
          variant="primary"
          onClick={handleOpenCreate}
          style={{ position: 'fixed', bottom: '80px', right: '20px', borderRadius: '999px', zIndex: 99 }}
        >
          + Batch
        </Button>,
        document.body
      )}

      {selectedBatch && (
        <BatchDetailDrawer
          key={selectedBatch.rowKey}
          selectedBatch={selectedBatch}
          batchDetail={batchDetail}
          detailLoading={detailLoading}
          onClose={closeBatchDetail}
        />
      )}

      {showModal &&
        createPortal(
          <BatchCreateModal
            onClose={() => setShowModal(false)}
            formData={formData}
            setFormData={setFormData}
            variantsList={variantsList}
            handleVariantSelect={handleVariantSelect}
            handleSubmit={handleSubmit}
          />,
          document.body
        )}
    </div>
  );
};
