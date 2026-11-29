import React, { useState } from 'react';
import { Search, ShieldAlert, Download, Trash2, CheckCircle2, Clock, Eye, AlertTriangle } from 'lucide-react';

export interface DuplicatePOItem {
  id: string;
  sheet_name: string;
  field: string;
  value: string;
  first_row_index: number;
  duplicate_row_index: number;
  array_index: number;
}

export interface ImportJobLog {
  id: string;
  job_id: string;
  entity_type: string;
  status: string;
  total_rows?: number;
  imported_rows?: number;
  failed_rows?: number;
  created_at: string;
  error_sheet_link?: string;
  filename?: string;
}

/* -------------------------------------------------------------
 * 1. Errors Table
 * ------------------------------------------------------------- */
export interface PurchaseOrderImportErrorsTableProps {
  errors: any[];
  filteredErrors: any[];
  selectedSheetFilter: string;
  setSelectedSheetFilter: (sheet: string) => void;
  errorSearchQuery: string;
  setErrorSearchQuery: (query: string) => void;
  isImportValidating: boolean;
  onPurgeAllInvalidRows: () => void;
  onRemoveSingleInvalidRow: (err: any) => void;
  onDownloadErrorReport: () => void;
  onDownloadInvalidRowsOnly: () => void;
}

export const PurchaseOrderImportErrorsTable: React.FC<PurchaseOrderImportErrorsTableProps> = ({
  errors,
  filteredErrors,
  selectedSheetFilter,
  setSelectedSheetFilter,
  errorSearchQuery,
  setErrorSearchQuery,
  onPurgeAllInvalidRows,
  onRemoveSingleInvalidRow,
  onDownloadErrorReport,
  onDownloadInvalidRowsOnly,
}) => {
  return (
    <div>
      <div style={{
        padding: '0.75rem 1.5rem',
        borderBottom: '1px solid #f1f5f9',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.75rem',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fafafa',
      }}>
        {/* Sheet Filter Pills */}
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>Filter by Sheet:</span>
          {[
            { id: 'all', label: 'All' },
            { id: 'purchaseorders', label: 'Purchase Orders' },
            { id: 'items', label: 'Items / Lines' },
          ].map((sheet) => {
            const count = sheet.id === 'all'
              ? (errors || []).length
              : (errors || []).filter((e: any) => {
                  const sName = String(e.sheet_name || e.SheetName || e.sheet || '').toLowerCase();
                  return sName.includes(sheet.id === 'purchaseorders' ? 'order' : 'item') || sName.includes(sheet.id === 'purchaseorders' ? 'po' : 'line');
                }).length;

            return (
              <button
                key={sheet.id}
                type="button"
                onClick={() => setSelectedSheetFilter(sheet.id)}
                style={{
                  padding: '0.25rem 0.75rem',
                  borderRadius: '20px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: selectedSheetFilter === sheet.id ? '#0284c7' : '#f1f5f9',
                  color: selectedSheetFilter === sheet.id ? '#ffffff' : '#475569',
                }}
              >
                {sheet.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Search & Actions */}
        {errors && errors.length > 0 && (
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', width: '200px' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                placeholder="Search error..."
                value={errorSearchQuery}
                onChange={(e) => setErrorSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.4rem 0.6rem 0.4rem 2rem',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  fontSize: '0.775rem',
                  outline: 'none',
                  backgroundColor: '#ffffff',
                }}
              />
            </div>
            <button
              type="button"
              onClick={onDownloadErrorReport}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                padding: '0.4rem 0.75rem',
                backgroundColor: '#ffffff',
                border: '1px solid #cbd5e1',
                borderRadius: '6px',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: '#334155',
                cursor: 'pointer',
              }}
              title="Download full error summary report"
            >
              <Download size={13} /> Export Errors (.xlsx)
            </button>
            <button
              type="button"
              onClick={onDownloadInvalidRowsOnly}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                padding: '0.4rem 0.75rem',
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '6px',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: '#b91c1c',
                cursor: 'pointer',
              }}
              title="Download only invalid rows to fix offline"
            >
              <Download size={13} /> Invalid Rows Only
            </button>
            <button
              type="button"
              onClick={onPurgeAllInvalidRows}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                padding: '0.4rem 0.75rem',
                backgroundColor: '#fff1f2',
                border: '1px solid #fecdd3',
                borderRadius: '6px',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: '#e11d48',
                cursor: 'pointer',
              }}
              title="Discard all invalid rows from memory and proceed with valid records"
            >
              <Trash2 size={13} /> Purge All Invalid Rows
            </button>
          </div>
        )}
      </div>

      {/* Errors Table Body */}
      {filteredErrors && filteredErrors.length > 0 ? (
        <div style={{ maxHeight: '420px', overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', textAlign: 'left' }}>
            <thead style={{ position: 'sticky', top: 0, backgroundColor: '#f8fafc', zIndex: 1, borderBottom: '2px solid #e2e8f0' }}>
              <tr>
                <th style={{ padding: '0.75rem 1rem', color: '#475569', fontWeight: 600, width: '120px' }}>Sheet</th>
                <th style={{ padding: '0.75rem 1rem', color: '#475569', fontWeight: 600, width: '90px' }}>Row #</th>
                <th style={{ padding: '0.75rem 1rem', color: '#475569', fontWeight: 600, width: '140px' }}>Field / Column</th>
                <th style={{ padding: '0.75rem 1rem', color: '#475569', fontWeight: 600, width: '160px' }}>Current Value</th>
                <th style={{ padding: '0.75rem 1rem', color: '#475569', fontWeight: 600 }}>Validation Message</th>
                <th style={{ padding: '0.75rem 1rem', color: '#475569', fontWeight: 600, width: '80px', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredErrors.map((err, idx) => {
                const sheet = err.sheet_name || err.SheetName || err.sheet || 'PurchaseOrders';
                const row = err.row_index || err.row_num || err.row || (idx + 2);
                const field = err.field || err.col_name || err.column || '-';
                const val = err.value !== undefined ? String(err.value) : (err.col_val !== undefined ? String(err.col_val) : '-');
                const msg = err.message || err.error || 'Validation error';

                return (
                  <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: idx % 2 === 0 ? '#ffffff' : '#fcfcfc' }}>
                    <td style={{ padding: '0.6rem 1rem', fontWeight: 600, color: '#334155' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.725rem',
                        backgroundColor: sheet.toLowerCase().includes('item') ? '#f0fdf4' : '#eff6ff',
                        color: sheet.toLowerCase().includes('item') ? '#166534' : '#1e40af',
                      }}>
                        {sheet}
                      </span>
                    </td>
                    <td style={{ padding: '0.6rem 1rem', fontFamily: 'monospace', fontWeight: 600, color: '#0284c7' }}>
                      Row {row}
                    </td>
                    <td style={{ padding: '0.6rem 1rem', fontWeight: 600, color: '#475569' }}>
                      <code>{field}</code>
                    </td>
                    <td style={{ padding: '0.6rem 1rem', color: '#64748b', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={val}>
                      {val || <span style={{ color: '#cbd5e1', fontStyle: 'italic' }}>&lt;empty&gt;</span>}
                    </td>
                    <td style={{ padding: '0.6rem 1rem', color: '#b91c1c' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <ShieldAlert size={14} color="#dc2626" style={{ flexShrink: 0 }} />
                        <span>{msg}</span>
                      </div>
                    </td>
                    <td style={{ padding: '0.6rem 1rem', textAlign: 'center' }}>
                      <button
                        type="button"
                        onClick={() => onRemoveSingleInvalidRow(err)}
                        style={{
                          border: 'none',
                          background: 'none',
                          color: '#94a3b8',
                          cursor: 'pointer',
                          padding: '0.2rem',
                          borderRadius: '4px',
                        }}
                        title="Remove this invalid row"
                        onMouseEnter={(e) => (e.currentTarget.style.color = '#ef4444')}
                        onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ padding: '3rem 2rem', textAlign: 'center', color: '#16a34a' }}>
          <CheckCircle2 size={36} color="#16a34a" style={{ margin: '0 auto 0.75rem auto' }} />
          <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>Zero Validation Errors Found!</h4>
          <p style={{ margin: '0.35rem 0 0 0', fontSize: '0.825rem', color: '#64748b' }}>
            All purchase orders and line items satisfy relational, numeric, and required field rules.
          </p>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------
 * 2. Duplicates Table
 * ------------------------------------------------------------- */
export interface PurchaseOrderImportDuplicatesTableProps {
  duplicates: DuplicatePOItem[];
  onDeduplicateKeepFirst: () => void;
  onRemoveSingleDuplicateRow: (dup: DuplicatePOItem) => void;
}

export const PurchaseOrderImportDuplicatesTable: React.FC<PurchaseOrderImportDuplicatesTableProps> = ({
  duplicates,
  onDeduplicateKeepFirst,
  onRemoveSingleDuplicateRow,
}) => {
  if (!duplicates || duplicates.length === 0) {
    return (
      <div style={{ padding: '3rem 2rem', textAlign: 'center', color: '#16a34a' }}>
        <CheckCircle2 size={36} color="#16a34a" style={{ margin: '0 auto 0.75rem auto' }} />
        <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>No Duplicate PO Identifiers</h4>
        <p style={{ margin: '0.35rem 0 0 0', fontSize: '0.825rem', color: '#64748b' }}>
          Each purchase order in the spreadsheet has a distinct and unique order identifier.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div style={{
        padding: '0.75rem 1.5rem',
        borderBottom: '1px solid #f1f5f9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fffbeb',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#b45309' }}>
          <AlertTriangle size={16} />
          <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>
            Found {duplicates.length} duplicate purchase order record(s) within the upload batch.
          </span>
        </div>
        <button
          type="button"
          onClick={onDeduplicateKeepFirst}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.3rem',
            padding: '0.4rem 0.85rem',
            backgroundColor: '#d97706',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            fontSize: '0.775rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Auto Deduplicate (Keep First Instance)
        </button>
      </div>

      <div style={{ maxHeight: '420px', overflowY: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', textAlign: 'left' }}>
          <thead style={{ position: 'sticky', top: 0, backgroundColor: '#f8fafc', zIndex: 1, borderBottom: '2px solid #e2e8f0' }}>
            <tr>
              <th style={{ padding: '0.75rem 1rem', color: '#475569', fontWeight: 600 }}>Duplicate Identifier</th>
              <th style={{ padding: '0.75rem 1rem', color: '#475569', fontWeight: 600 }}>First Seen Row</th>
              <th style={{ padding: '0.75rem 1rem', color: '#475569', fontWeight: 600 }}>Duplicate Row</th>
              <th style={{ padding: '0.75rem 1rem', color: '#475569', fontWeight: 600, textAlign: 'center' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {duplicates.map((dup, idx) => (
              <tr key={dup.id || idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '0.6rem 1rem', fontWeight: 600, color: '#334155' }}>
                  <code>{dup.value}</code> ({dup.field})
                </td>
                <td style={{ padding: '0.6rem 1rem', color: '#059669', fontWeight: 600 }}>
                  Row {dup.first_row_index}
                </td>
                <td style={{ padding: '0.6rem 1rem', color: '#dc2626', fontWeight: 600 }}>
                  Row {dup.duplicate_row_index}
                </td>
                <td style={{ padding: '0.6rem 1rem', textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={() => onRemoveSingleDuplicateRow(dup)}
                    style={{
                      border: 'none',
                      background: 'none',
                      color: '#ef4444',
                      cursor: 'pointer',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.2rem',
                    }}
                  >
                    <Trash2 size={13} /> Discard Row {dup.duplicate_row_index}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------
 * 3. Preview Table
 * ------------------------------------------------------------- */
export interface PurchaseOrderImportPreviewTableProps {
  parsedDataSummary: {
    orders: any[];
    items: any[];
  };
}

export const PurchaseOrderImportPreviewTable: React.FC<PurchaseOrderImportPreviewTableProps> = ({
  parsedDataSummary,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'items'>('orders');

  const orders = parsedDataSummary.orders || [];
  const items = parsedDataSummary.items || [];

  return (
    <div>
      <div style={{
        padding: '0.6rem 1.5rem',
        borderBottom: '1px solid #f1f5f9',
        display: 'flex',
        gap: '0.5rem',
        backgroundColor: '#fafafa',
      }}>
        <button
          type="button"
          onClick={() => setActiveSubTab('orders')}
          style={{
            padding: '0.35rem 0.85rem',
            borderRadius: '6px',
            border: 'none',
            fontSize: '0.8rem',
            fontWeight: 600,
            cursor: 'pointer',
            backgroundColor: activeSubTab === 'orders' ? '#0284c7' : '#ffffff',
            color: activeSubTab === 'orders' ? '#ffffff' : '#475569',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          }}
        >
          Purchase Orders ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('items')}
          style={{
            padding: '0.35rem 0.85rem',
            borderRadius: '6px',
            border: 'none',
            fontSize: '0.8rem',
            fontWeight: 600,
            cursor: 'pointer',
            backgroundColor: activeSubTab === 'items' ? '#0284c7' : '#ffffff',
            color: activeSubTab === 'items' ? '#ffffff' : '#475569',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          }}
        >
          Line Items ({items.length})
        </button>
      </div>

      <div style={{ maxHeight: '420px', overflowY: 'auto' }}>
        {activeSubTab === 'orders' ? (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', textAlign: 'left' }}>
            <thead style={{ position: 'sticky', top: 0, backgroundColor: '#f8fafc', zIndex: 1, borderBottom: '2px solid #e2e8f0' }}>
              <tr>
                <th style={{ padding: '0.6rem 1rem', color: '#475569', fontWeight: 600 }}>PO Number</th>
                <th style={{ padding: '0.6rem 1rem', color: '#475569', fontWeight: 600 }}>Supplier Name</th>
                <th style={{ padding: '0.6rem 1rem', color: '#475569', fontWeight: 600 }}>Order Date</th>
                <th style={{ padding: '0.6rem 1rem', color: '#475569', fontWeight: 600 }}>Lines</th>
                <th style={{ padding: '0.6rem 1rem', color: '#475569', fontWeight: 600 }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 100).map((po, idx) => {
                const poNum = po.PONumber || po.po_number || po.RefNo || po.ref_no || po.DocNo || `PO-${idx + 1}`;
                const supp = po.SupplierName || po.supplier_name || po.AccountName || po.account_name || '-';
                const date = po.PODate || po.po_date || po.VouDate || po.vou_date || '-';
                const lineCount = (items || []).filter((it: any) => {
                  const itPo = it.PONumber || it.po_number || it.RefNo || it.ref_no || it.DocNo;
                  return itPo === poNum;
                }).length;

                return (
                  <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.5rem 1rem', fontWeight: 600, color: '#0284c7' }}>{poNum}</td>
                    <td style={{ padding: '0.5rem 1rem', fontWeight: 500, color: '#1e293b' }}>{supp}</td>
                    <td style={{ padding: '0.5rem 1rem', color: '#64748b' }}>{date}</td>
                    <td style={{ padding: '0.5rem 1rem', color: '#334155' }}>
                      <span style={{ padding: '0.15rem 0.5rem', backgroundColor: '#f1f5f9', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>
                        {lineCount || 1} line(s)
                      </span>
                    </td>
                    <td style={{ padding: '0.5rem 1rem', color: '#059669', fontWeight: 600 }}>DRAFT</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', textAlign: 'left' }}>
            <thead style={{ position: 'sticky', top: 0, backgroundColor: '#f8fafc', zIndex: 1, borderBottom: '2px solid #e2e8f0' }}>
              <tr>
                <th style={{ padding: '0.6rem 1rem', color: '#475569', fontWeight: 600 }}>Parent PO</th>
                <th style={{ padding: '0.6rem 1rem', color: '#475569', fontWeight: 600 }}>Product / Item</th>
                <th style={{ padding: '0.6rem 1rem', color: '#475569', fontWeight: 600 }}>SKU</th>
                <th style={{ padding: '0.6rem 1rem', color: '#475569', fontWeight: 600 }}>Quantity</th>
                <th style={{ padding: '0.6rem 1rem', color: '#475569', fontWeight: 600 }}>Rate</th>
                <th style={{ padding: '0.6rem 1rem', color: '#475569', fontWeight: 600 }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {items.slice(0, 150).map((it, idx) => {
                const poNum = it.PONumber || it.po_number || it.RefNo || it.ref_no || '-';
                const prod = it.ProductName || it.product_name || it.Product || it.Item || it.item_name || '-';
                const sku = it.SKU || it.sku || it.SKUCode || it.sku_code || '-';
                const qty = it.Quantity || it.qty || it.OrderedQuantity || '1';
                const rate = it.Rate || it.rate || it.UnitPrice || it.CostRate || '-';
                const total = it.Amount || it.amount || it.Total || it.NetAmount || (Number(qty) * Number(rate) || '-');

                return (
                  <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.5rem 1rem', fontWeight: 600, color: '#0284c7' }}>{poNum}</td>
                    <td style={{ padding: '0.5rem 1rem', fontWeight: 500, color: '#1e293b' }}>{prod}</td>
                    <td style={{ padding: '0.5rem 1rem', color: '#64748b', fontFamily: 'monospace' }}>{sku}</td>
                    <td style={{ padding: '0.5rem 1rem', fontWeight: 600, color: '#0f172a' }}>{qty}</td>
                    <td style={{ padding: '0.5rem 1rem', color: '#475569' }}>₹{rate}</td>
                    <td style={{ padding: '0.5rem 1rem', fontWeight: 600, color: '#059669' }}>₹{total}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------
 * 4. History Table
 * ------------------------------------------------------------- */
export interface PurchaseOrderImportHistoryTableProps {
  historyJobs: ImportJobLog[];
  loadingHistory: boolean;
  onRefreshHistory: () => void;
  onDownloadErrorSheet?: (job: ImportJobLog) => void;
}

export const PurchaseOrderImportHistoryTable: React.FC<PurchaseOrderImportHistoryTableProps> = ({
  historyJobs,
  loadingHistory,
  onRefreshHistory,
  onDownloadErrorSheet,
}) => {
  if (loadingHistory) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
        <Clock size={28} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 0.5rem auto' }} />
        <p style={{ margin: 0, fontSize: '0.85rem' }}>Loading import history...</p>
      </div>
    );
  }

  if (!historyJobs || historyJobs.length === 0) {
    return (
      <div style={{ padding: '3rem 2rem', textAlign: 'center', color: '#64748b' }}>
        <Clock size={32} color="#94a3b8" style={{ margin: '0 auto 0.75rem auto' }} />
        <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 600, color: '#334155' }}>No Prior Import Records</h4>
        <p style={{ margin: '0.35rem 0 0 0', fontSize: '0.825rem' }}>
          Historical batches, error workbooks, and processing logs will be listed here.
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxHeight: '420px', overflowY: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', textAlign: 'left' }}>
        <thead style={{ position: 'sticky', top: 0, backgroundColor: '#f8fafc', zIndex: 1, borderBottom: '2px solid #e2e8f0' }}>
          <tr>
            <th style={{ padding: '0.6rem 1rem', color: '#475569', fontWeight: 600 }}>Job ID</th>
            <th style={{ padding: '0.6rem 1rem', color: '#475569', fontWeight: 600 }}>Date</th>
            <th style={{ padding: '0.6rem 1rem', color: '#475569', fontWeight: 600 }}>File</th>
            <th style={{ padding: '0.6rem 1rem', color: '#475569', fontWeight: 600 }}>Status</th>
            <th style={{ padding: '0.6rem 1rem', color: '#475569', fontWeight: 600 }}>Imported</th>
            <th style={{ padding: '0.6rem 1rem', color: '#475569', fontWeight: 600 }}>Errors</th>
            <th style={{ padding: '0.6rem 1rem', color: '#475569', fontWeight: 600, textAlign: 'center' }}>Error Report</th>
          </tr>
        </thead>
        <tbody>
          {historyJobs.map((job) => {
            const isSuccess = job.status === 'success' || job.status === 'completed';
            const isPartial = job.status === 'partial';
            const isFailed = job.status === 'failed';

            return (
              <tr key={job.id || job.job_id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '0.5rem 1rem', fontFamily: 'monospace', fontWeight: 600, color: '#0284c7' }}>
                  {(job.job_id || job.id || '').substring(0, 8)}...
                </td>
                <td style={{ padding: '0.5rem 1rem', color: '#64748b' }}>
                  {job.created_at ? new Date(job.created_at).toLocaleString() : '-'}
                </td>
                <td style={{ padding: '0.5rem 1rem', color: '#334155' }}>
                  {job.filename || 'purchase_orders.xlsx'}
                </td>
                <td style={{ padding: '0.5rem 1rem' }}>
                  <span style={{
                    display: 'inline-block',
                    padding: '0.15rem 0.5rem',
                    borderRadius: '12px',
                    fontSize: '0.725rem',
                    fontWeight: 700,
                    backgroundColor: isSuccess ? '#ecfdf5' : (isPartial ? '#fffbeb' : '#fef2f2'),
                    color: isSuccess ? '#059669' : (isPartial ? '#d97706' : '#dc2626'),
                  }}>
                    {job.status?.toUpperCase() || 'COMPLETED'}
                  </span>
                </td>
                <td style={{ padding: '0.5rem 1rem', fontWeight: 600, color: '#059669' }}>
                  {job.imported_rows ?? job.total_rows ?? '-'}
                </td>
                <td style={{ padding: '0.5rem 1rem', fontWeight: 600, color: job.failed_rows ? '#dc2626' : '#64748b' }}>
                  {job.failed_rows ?? 0}
                </td>
                <td style={{ padding: '0.5rem 1rem', textAlign: 'center' }}>
                  {job.error_sheet_link && onDownloadErrorSheet ? (
                    <button
                      type="button"
                      onClick={() => onDownloadErrorSheet(job)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        padding: '0.25rem 0.5rem',
                        backgroundColor: '#ffffff',
                        border: '1px solid #cbd5e1',
                        borderRadius: '4px',
                        fontSize: '0.725rem',
                        fontWeight: 600,
                        color: '#0284c7',
                        cursor: 'pointer',
                      }}
                    >
                      <Download size={12} /> Download
                    </button>
                  ) : (
                    <span style={{ color: '#cbd5e1' }}>-</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
