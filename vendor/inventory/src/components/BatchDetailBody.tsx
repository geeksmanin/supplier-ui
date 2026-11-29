import React from 'react';
import { Link } from 'react-router-dom';
import { LedgerBatchRow, BatchDetailPayload, unwrapNullString, unwrapNullDate } from '../hooks/useBatchesList';

export const BatchDetailBody: React.FC<{
  selectedBatch: LedgerBatchRow;
  batchDetail: BatchDetailPayload | null;
  detailLoading: boolean;
}> = ({ selectedBatch, batchDetail, detailLoading }) => {
  if (detailLoading) {
    return (
      <div className="batch-skeleton-stack">
        <div className="batch-skeleton-bar" />
        <div className="batch-skeleton-bar" />
        <div className="batch-skeleton-bar" />
      </div>
    );
  }

  const invoiceId = batchDetail ? unwrapNullString(batchDetail.batch?.purchase_invoice_id) : selectedBatch.purchase_invoice_id;
  const invoiceNum = batchDetail ? unwrapNullString(batchDetail.batch?.purchase_invoice_number) : selectedBatch.purchase_invoice_number;
  const supplierName = batchDetail ? unwrapNullString(batchDetail.batch?.supplier_name) : selectedBatch.supplier_name;
  const expiryDateDetail = batchDetail ? unwrapNullDate(batchDetail.batch?.expiry_date) : selectedBatch.expiry_date;
  const mfgDateDetail = batchDetail ? unwrapNullDate(batchDetail.batch?.manufacturing_date) : '';

  return (
    <>
      <div className="batch-provenance-box">
        <div className="batch-section-title">Purchase Provenance & Variant</div>
        <div className="batch-provenance-grid">
          <div>
            <span className="batch-sku-sub">Variant:</span>{' '}
            <strong>{batchDetail?.variant?.name || selectedBatch.variant_name || selectedBatch.variant_id}</strong>
          </div>
          <div>
            <span className="batch-sku-sub">SKU:</span>{' '}
            <strong className="batch-code-mono">{batchDetail?.variant?.sku_code || selectedBatch.sku_code || '-'}</strong>
          </div>
          <div>
            <span className="batch-sku-sub">Purchase Invoice:</span>{' '}
            {invoiceId && invoiceNum ? (
              <Link to={`/purchase-invoices/${invoiceId}`} className="batch-invoice-link">{invoiceNum}</Link>
            ) : (
              <strong>{invoiceNum || '-'}</strong>
            )}
          </div>
          <div>
            <span className="batch-sku-sub">Supplier:</span>{' '}
            <strong>{supplierName || '-'}</strong>
          </div>
          <div>
            <span className="batch-sku-sub">Mfg Date:</span>{' '}
            <strong>{mfgDateDetail || '-'}</strong>
          </div>
          <div>
            <span className="batch-sku-sub">Expiry Date:</span>{' '}
            <strong>{expiryDateDetail || 'No Expiry'}</strong>
          </div>
        </div>
      </div>

      <div>
        <div className="batch-section-title">Location Balances ({batchDetail?.locations?.length || 0})</div>
        {(batchDetail?.locations || []).length === 0 ? (
          <div className="batch-sku-sub">No active location balances.</div>
        ) : (
          <div className="batch-list-stack">
            {(batchDetail?.locations || []).map((loc: any, i: number) => (
              <div key={i} className="batch-row-item">
                <strong>{loc.account_code || loc.location_id}</strong>
                <span className="batch-qty-pill">{Number(loc.net_balance || 0)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="batch-section-title">Serial Units in Lot ({batchDetail?.serial_units?.length || 0})</div>
        {(batchDetail?.serial_units || []).length === 0 ? (
          <div className="batch-sku-sub">Non-serialized lot or no serial numbers recorded.</div>
        ) : (
          <div className="batch-serial-wrap">
            {(batchDetail?.serial_units || []).map((sn: any) => (
              <Link
                key={sn.id || sn.barcode}
                to={`/inventory-serial-passport?barcode=${encodeURIComponent(sn.barcode)}`}
                className={`batch-serial-chip ${sn.status === 'AVAILABLE' ? 'batch-serial-chip--avail' : ''}`}
              >
                {sn.barcode} ({sn.status})
              </Link>
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="batch-section-title">Stock Ledger Movements ({batchDetail?.ledger?.length || 0})</div>
        {(batchDetail?.ledger || []).length === 0 ? (
          <div className="batch-sku-sub">No ledger movements found.</div>
        ) : (
          <div className="batch-list-stack">
            {(batchDetail?.ledger || []).map((entry: any, i: number) => (
              <div key={entry.id || i} className="batch-row-item">
                <div>
                  <strong>{entry.voucher_type}</strong>
                  <span className="batch-sku-sub"> {entry.account_code}</span>
                </div>
                <span className="batch-qty-pill">
                  {entry.entry_type === 'DEBIT' ? '+' : '-'}{Number(entry.quantity || 0)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};
