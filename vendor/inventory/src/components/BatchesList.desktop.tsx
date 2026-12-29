import React from 'react';
import { Link } from 'react-router-dom';
import { Button, DataTable, Select, Input } from '@geeksman/core-ui';
import { LedgerBatchRow } from '../hooks/useBatchesList';
import { BatchesListViewProps, EXPIRY_STATUS_OPTIONS, getExpiryBadge } from './BatchesList.types';
import { BatchDetailDrawer } from './BatchDetailDrawer';
import { BatchCreateModal } from './BatchCreateModal';
import './BatchesList.css';

export const BatchesListDesktop: React.FC<BatchesListViewProps> = ({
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
  setPageSize,
  fetchData,
  onExportAll,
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
  const columns = [
    {
      key: 'batch_code',
      label: 'Batch / Lot Code',
      sortable: true,
      render: (val: string) => <span className="batch-code-mono">{val || 'DEFAULT'}</span>,
    },
    {
      key: 'variant_id',
      label: 'Variant / SKU',
      render: (_: any, row: LedgerBatchRow) => (
        <div>
          <strong>{row.variant_name || row.variant_id || '-'}</strong>
          {row.sku_code && <div className="batch-sku-sub">{row.sku_code}</div>}
        </div>
      ),
    },
    {
      key: 'location_id',
      label: 'Location Bin',
      render: (_: any, row: LedgerBatchRow) => <strong>{row.location_name || row.location_id || '-'}</strong>,
    },
    {
      key: 'net_balance',
      label: 'On-Hand Qty',
      render: (val: number) => <span className="batch-qty-pill">{Number(val || 0)}</span>,
    },
    {
      key: 'expiry_date',
      label: 'Expiry (FEFO)',
      render: (val: string) => {
        const badge = getExpiryBadge(val);
        return <span className={badge.className}>{badge.label}</span>;
      },
    },
    {
      key: 'purchase_invoice_number',
      label: 'Purchase Invoice',
      render: (_: any, row: LedgerBatchRow) =>
        row.purchase_invoice_id && row.purchase_invoice_number ? (
          <Link to={`/purchase-invoices/${row.purchase_invoice_id}`} onClick={(e) => e.stopPropagation()} className="batch-invoice-link">
            {row.purchase_invoice_number}
          </Link>
        ) : (
          <span className="batch-sku-sub">{row.purchase_invoice_number || '-'}</span>
        ),
    },
    {
      key: 'supplier_name',
      label: 'Supplier',
      render: (val: string) => <span>{val || '-'}</span>,
    },
    {
      key: 'actions',
      label: 'Details',
      render: (_: any, row: LedgerBatchRow) => (
        <Button variant="secondary" onClick={(e: React.MouseEvent) => { e.stopPropagation(); openBatchDetail(row); }}>
          Inspect
        </Button>
      ),
    },
  ];

  return (
    <div className="batches-page">
      <div className="batches-card">
        <div className="batches-toolbar">
          <div className="batches-filters">
            <div className="batches-search-input">
              <Input value={searchVal} onChange={(e) => setSearchVal(e.target.value)} placeholder="Search batch code, SKU, or location..." />
            </div>
            <div className="batches-expiry-select">
              <Select value={expiryFilter} onChange={(val) => setExpiryFilter(String(val || ''))} options={EXPIRY_STATUS_OPTIONS} />
            </div>
          </div>
          <div className="batches-actions">
            <Button variant="secondary" onClick={fetchData}>Refresh</Button>
            <Button variant="primary" onClick={handleOpenCreate}>+ Create Batch</Button>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={data}
          searchVal={searchVal}
          setSearchVal={setSearchVal}
          pageSize={pageSize}
          setPageSize={setPageSize}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalItems={total}
          onExportAll={onExportAll}
          loading={loading}
          onRefresh={fetchData}
          onRowClick={(row: LedgerBatchRow) => openBatchDetail(row)}
        />
      </div>

      {selectedBatch && (
        <BatchDetailDrawer
          key={selectedBatch.rowKey}
          selectedBatch={selectedBatch}
          batchDetail={batchDetail}
          detailLoading={detailLoading}
          onClose={closeBatchDetail}
        />
      )}

      {showModal && (
        <BatchCreateModal
          onClose={() => setShowModal(false)}
          formData={formData}
          setFormData={setFormData}
          variantsList={variantsList}
          handleVariantSelect={handleVariantSelect}
          handleSubmit={handleSubmit}
        />
      )}
    </div>
  );
};
