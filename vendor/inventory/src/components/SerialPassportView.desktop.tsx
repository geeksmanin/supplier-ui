import React from 'react';
import { Barcode, MapPin, History, Package, Layers, ArrowRight, X } from 'lucide-react';
import { Button, DataTable, Input, Select } from '@geeksman/core-ui';
import { SerialListItem, SerialCustodyEvent, formatSerialVariantTitle } from '../hooks/useSerialPassport';
import {
  SerialPassportRenderProps,
  SERIAL_STATUS_OPTIONS,
  getSerialStatusBadgeClass,
} from './SerialPassportView.types';
import './SerialPassportView.css';

export const SerialPassportViewDesktop: React.FC<SerialPassportRenderProps> = ({
  barcode,
  setBarcode,
  searchVal,
  setSearchVal,
  statusFilter,
  setStatusFilter,
  serials,
  total,
  listLoading,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  fetchSerials,
  onExportAll,
  passportLoading,
  passportData,
  error,
  onSearch,
  onResetFilters,
  onClearSelected,
}) => {
  const columns = [
    {
      key: 'barcode',
      label: 'Serial / IMEI',
      sortable: true,
      filterType: 'none' as const,
      render: (val: string) => (
        <span className="serial-barcode-pill">
          <Barcode size={13} />
          <span>{val}</span>
        </span>
      ),
    },
    {
      key: 'variant_name',
      label: 'Product / Variant',
      sortable: true,
      filterType: 'none' as const,
      render: (_: any, row: SerialListItem) => {
        const displayTitle = formatSerialVariantTitle(row);
        return (
          <div className="serial-product-cell">
            <span className="serial-product-title" title={displayTitle}>
              {displayTitle}
            </span>
            <div className="serial-product-meta">
              {row.sku_code ? (
                <span className="serial-sku-tag">SKU: {row.sku_code}</span>
              ) : (
                <span className="serial-id-muted">Ref: {row.variant_id || '-'}</span>
              )}
            </div>
          </div>
        );
      },
    },
    {
      key: 'batch_code',
      label: 'Batch Code',
      filterType: 'none' as const,
      render: (val: string) => (
        <span className="serial-batch-pill">
          <Layers size={12} />
          <span>{val || 'DEFAULT'}</span>
        </span>
      ),
    },
    {
      key: 'location_id',
      label: 'Location Bin',
      filterType: 'none' as const,
      render: (val: string) => (
        <span className="serial-bin-pill">
          <MapPin size={12} />
          <span>{val || 'Unassigned'}</span>
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      filterType: 'none' as const,
      render: (val: string) => <span className={getSerialStatusBadgeClass(val)}>{val}</span>,
    },
    {
      key: 'actions',
      label: 'Custody Logs',
      align: 'center' as const,
      filterType: 'none' as const,
      render: (_: any, row: SerialListItem) => (
        <Button
          variant="secondary"
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation();
            onSearch(row.barcode);
          }}
          className="serial-custody-btn"
        >
          <History size={13} />
          <span>View Custody</span>
        </Button>
      ),
    },
  ];

  const dataTableFilters = (
    <div className="serial-datalist-filters">
      <div className="serial-status-select-wrap">
        <Select
          value={statusFilter}
          onChange={(val) => setStatusFilter(String(val || ''))}
          options={SERIAL_STATUS_OPTIONS}
        />
      </div>
    </div>
  );

  const dataTableScanAction = (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSearch();
      }}
      className="serial-scan-form"
    >
      <div className="serial-scan-input-wrap">
        <Input
          value={barcode}
          onChange={(e) => setBarcode(e.target.value)}
          placeholder="Scan serial for passport..."
        />
      </div>
      <Button type="submit" variant="primary" disabled={passportLoading || !barcode.trim()}>
        Inspect
      </Button>
    </form>
  );

  return (
    <div className="serial-page">
      <div className="serial-card">
        <DataTable
          seamless
          columns={columns}
          data={serials}
          searchVal={searchVal}
          setSearchVal={setSearchVal}
          searchPlaceholder="Search by serial / IMEI, product, variant, SKU or batch..."
          filterDropdowns={dataTableFilters}
          actionButton={dataTableScanAction}
          onResetAll={onResetFilters}
          pageSize={pageSize}
          setPageSize={setPageSize}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalItems={total}
          onExportAll={onExportAll}
          loading={listLoading}
          onRefresh={fetchSerials}
          onRowClick={(row: SerialListItem) => onSearch(row.barcode)}
        />
      </div>

      {(passportData || passportLoading || error) && (
        <div key={passportData?.serial_no || barcode || 'serial-drawer'}>
          <div className="serial-drawer-backdrop" onClick={onClearSelected} />
          <div className="serial-drawer-panel">
            <div className="serial-drawer-header">
              <div className="serial-drawer-title-group">
                <div className="serial-drawer-eyebrow">
                  <Barcode size={13} />
                  <span>Serial Unit Custody Passport</span>
                </div>
                <div className="serial-drawer-serial">{passportData?.serial_no || barcode}</div>
              </div>
              <button type="button" className="serial-drawer-close" onClick={onClearSelected} aria-label="Close passport">
                <X size={16} />
              </button>
            </div>

            <div className="serial-drawer-body">
              {passportLoading && (
                <div className="serial-skeleton-stack">
                  <div className="serial-skeleton-bar" />
                  <div className="serial-skeleton-bar" />
                  <div className="serial-skeleton-bar" />
                </div>
              )}
              {error && <div className="serial-error-box">{error}</div>}
              {passportData && (
                <>
                  <div className="serial-snapshot">
                    <div className="serial-snapshot-head">
                      <span className="serial-snapshot-label">Unit Snapshot</span>
                      <span className={getSerialStatusBadgeClass(passportData.current_status)}>
                        {passportData.current_status}
                      </span>
                    </div>

                    <div className="serial-snapshot-product">
                      <Package size={16} />
                      <div>
                        <div className="serial-product-title">{formatSerialVariantTitle(passportData)}</div>
                        {passportData.sku_code && <div className="serial-sku-tag">SKU: {passportData.sku_code}</div>}
                      </div>
                    </div>

                    <div className="serial-snapshot-grid">
                      <div className="serial-snapshot-field">
                        <span className="serial-field-label">Batch / Lot</span>
                        <span className="serial-field-value">{passportData.batch_code || 'DEFAULT'}</span>
                      </div>
                      <div className="serial-snapshot-field">
                        <span className="serial-field-label">Current Bin</span>
                        <span className="serial-field-value">{passportData.current_location || 'Not Assigned'}</span>
                      </div>
                      <div className="serial-snapshot-field">
                        <span className="serial-field-label">Owner</span>
                        <span className="serial-field-value">
                          {passportData.owner_id ? `${passportData.owner_type || 'Party'} #${passportData.owner_id}` : 'Tenant Inventory'}
                        </span>
                      </div>
                      <div className="serial-snapshot-field">
                        <span className="serial-field-label">Variant ID</span>
                        <span className="serial-field-value serial-mono-small">{passportData.variant_id || '-'}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="serial-timeline-heading">
                      Chronological Custody Timeline ({passportData.timeline.length} events)
                    </h3>
                    {passportData.timeline.length === 0 ? (
                      <div className="serial-snapshot">No custody log events recorded for this unit.</div>
                    ) : (
                      <div className="serial-timeline-list">
                        {passportData.timeline.map((evt: SerialCustodyEvent, idx: number) => (
                          <div key={evt.id || idx} className="serial-event-card">
                            <div className="serial-event-head">
                              <span className="serial-event-badge">
                                {evt.voucher_type} {evt.voucher_id ? `(#${evt.voucher_id})` : ''}
                              </span>
                              <span className="serial-event-time">
                                {evt.event_timestamp ? new Date(evt.event_timestamp).toLocaleString() : '-'}
                              </span>
                            </div>
                            <div className="serial-event-hops">
                              <span>{evt.from_location_id || evt.from_org_id || 'External / Initial'}</span>
                              <ArrowRight size={13} />
                              <strong>{evt.to_location_id || evt.to_org_id || 'Dispatched'}</strong>
                            </div>
                            {evt.condition_notes && <div className="serial-event-notes">{evt.condition_notes}</div>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
