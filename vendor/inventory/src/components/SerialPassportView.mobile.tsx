import React from 'react';
import { createPortal } from 'react-dom';
import { Barcode, MapPin, Package, ArrowRight, X } from 'lucide-react';
import { Button, Input, Select } from '@geeksman/core-ui';
import { SerialCustodyEvent, SerialListItem, formatSerialVariantTitle } from '../hooks/useSerialPassport';
import {
  SerialPassportRenderProps,
  SERIAL_STATUS_OPTIONS,
  getSerialStatusBadgeClass,
} from './SerialPassportView.types';
import './SerialPassportView.css';

export const SerialPassportViewMobile: React.FC<SerialPassportRenderProps> = ({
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
  fetchSerials,
  passportLoading,
  passportData,
  error,
  onSearch,
  onClearSelected,
}) => {
  return (
    <div className="serial-mobile-page">
      <div className="serial-mobile-filter-card">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearch();
          }}
          className="serial-mobile-scan-row"
        >
          <div className="serial-mobile-flex-input">
            <Input value={barcode} onChange={(e) => setBarcode(e.target.value)} placeholder="Scan serial / barcode..." />
          </div>
          <Button type="submit" variant="primary" disabled={passportLoading || !barcode.trim()}>
            Inspect
          </Button>
        </form>

        <div className="serial-mobile-search-row">
          <div className="serial-mobile-flex-input">
            <Input value={searchVal} onChange={(e) => setSearchVal(e.target.value)} placeholder="Filter by serial, product or SKU..." />
          </div>
          <div className="serial-mobile-status-select">
            <Select value={statusFilter} onChange={(val) => setStatusFilter(String(val || ''))} options={SERIAL_STATUS_OPTIONS} />
          </div>
          <Button variant="secondary" onClick={fetchSerials}>
            Sync
          </Button>
        </div>
      </div>

      {listLoading ? (
        <div className="serial-skeleton-stack">
          <div className="serial-skeleton-bar" />
          <div className="serial-skeleton-bar" />
          <div className="serial-skeleton-bar" />
        </div>
      ) : serials.length === 0 ? (
        <div className="serial-mobile-card">No serial units found matching your filters.</div>
      ) : (
        <div className="serial-mobile-list">
          {serials.map((unit: SerialListItem, idx: number) => (
            <div key={unit.id || unit.barcode} onClick={() => onSearch(unit.barcode)} className="serial-mobile-card">
              <div className="serial-mobile-card-head">
                <span className="serial-barcode-pill">
                  <Barcode size={12} />
                  <span>#{(currentPage - 1) * pageSize + idx + 1} · {unit.barcode}</span>
                </span>
                <span className={getSerialStatusBadgeClass(unit.status)}>{unit.status}</span>
              </div>

              <div className="serial-product-cell">
                <span className="serial-product-title">{formatSerialVariantTitle(unit)}</span>
                {unit.sku_code && <span className="serial-sku-tag">SKU: {unit.sku_code}</span>}
              </div>

              <div className="serial-mobile-card-foot">
                <span className="serial-bin-pill">
                  <MapPin size={11} />
                  <span>{unit.location_id || 'Unassigned'}</span>
                </span>
                <span className="serial-batch-pill">{unit.batch_code || 'DEFAULT'}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {total > pageSize && (
        <div className="serial-mobile-pagination">
          <Button variant="secondary" disabled={currentPage === 1} onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}>
            &larr; Prev
          </Button>
          <span className="serial-mobile-page-label">
            Page {currentPage} of {Math.max(1, Math.ceil(total / pageSize))}
          </span>
          <Button variant="secondary" disabled={currentPage >= Math.ceil(total / pageSize)} onClick={() => setCurrentPage(currentPage + 1)}>
            Next &rarr;
          </Button>
        </div>
      )}

      {(passportData || passportLoading || error) &&
        createPortal(
          <div key={passportData?.serial_no || barcode || 'mobile-serial-sheet'}>
            <div className="serial-drawer-backdrop" onClick={onClearSelected} />
            <div className="serial-mobile-sheet">
              <div className="serial-mobile-sheet-head">
                <strong className="serial-drawer-serial">{passportData?.serial_no || barcode}</strong>
                <button type="button" onClick={onClearSelected} className="serial-drawer-close" aria-label="Close">
                  <X size={16} />
                </button>
              </div>
              {passportLoading && (
                <div className="serial-skeleton-stack">
                  <div className="serial-skeleton-bar" />
                  <div className="serial-skeleton-bar" />
                </div>
              )}
              {error && <div className="serial-error-box">{error}</div>}
              {passportData && (
                <div className="serial-mobile-list">
                  <div className="serial-snapshot-product">
                    <Package size={16} />
                    <div>
                      <div className="serial-product-title">{formatSerialVariantTitle(passportData)}</div>
                      {passportData.sku_code && <div className="serial-sku-tag">SKU: {passportData.sku_code}</div>}
                    </div>
                  </div>
                  <div className="serial-snapshot-grid">
                    <div className="serial-snapshot-field">
                      <span className="serial-field-label">Status</span>
                      <span className={getSerialStatusBadgeClass(passportData.current_status)}>
                        {passportData.current_status}
                      </span>
                    </div>
                    <div className="serial-snapshot-field">
                      <span className="serial-field-label">Batch</span>
                      <span className="serial-field-value">{passportData.batch_code || 'DEFAULT'}</span>
                    </div>
                    <div className="serial-snapshot-field serial-span-two">
                      <span className="serial-field-label">Location Bin</span>
                      <span className="serial-field-value">{passportData.current_location || 'Not Assigned'}</span>
                    </div>
                  </div>
                  <div className="serial-timeline-heading">Custody Timeline ({passportData.timeline.length})</div>
                  {passportData.timeline.map((evt: SerialCustodyEvent, idx: number) => (
                    <div key={evt.id || idx} className="serial-event-card">
                      <div className="serial-event-head">
                        <span className="serial-event-badge">{evt.voucher_type}</span>
                        <span className="serial-event-time">
                          {evt.event_timestamp ? new Date(evt.event_timestamp).toLocaleDateString() : ''}
                        </span>
                      </div>
                      <div className="serial-event-hops">
                        <span>{evt.from_location_id || 'Initial'}</span>
                        <ArrowRight size={12} />
                        <strong>{evt.to_location_id || 'Dispatched'}</strong>
                      </div>
                      {evt.condition_notes && <div className="serial-event-notes">{evt.condition_notes}</div>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
