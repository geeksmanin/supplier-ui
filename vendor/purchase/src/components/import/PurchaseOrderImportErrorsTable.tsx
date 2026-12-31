import React from 'react';
import { Search, ShieldAlert, Download, Trash2, CheckCircle2 } from 'lucide-react';
import styles from './MaxxPurchaseOrderImport.module.css';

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
      <div className={styles.toolbar}>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>Filter by Sheet:</span>
          {[
            { id: 'all', label: 'All' },
            { id: 'purchaseorders', label: 'Purchase Orders' },
            { id: 'items', label: 'Items / Lines' },
          ].map((sheet) => {
            const count =
              sheet.id === 'all'
                ? (errors || []).length
                : (errors || []).filter((e: any) => {
                    const sName = String(e.sheet_name || e.SheetName || e.sheet || '').toLowerCase();
                    return (
                      sName.includes(sheet.id === 'purchaseorders' ? 'order' : 'item') ||
                      sName.includes(sheet.id === 'purchaseorders' ? 'po' : 'line')
                    );
                  }).length;

            return (
              <button
                key={sheet.id}
                type="button"
                onClick={() => setSelectedSheetFilter(sheet.id)}
                className={`${styles.pillBtn} ${selectedSheetFilter === sheet.id ? styles.pillBtnActive : ''}`}
              >
                {sheet.label} ({count})
              </button>
            );
          })}
        </div>

        {errors && errors.length > 0 && (
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', width: '200px' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                placeholder="Search error..."
                value={errorSearchQuery}
                onChange={(e) => setErrorSearchQuery(e.target.value)}
                style={{ width: '100%', padding: '0.4rem 0.6rem 0.4rem 2rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.775rem', outline: 'none', backgroundColor: '#ffffff' }}
              />
            </div>
            <button type="button" onClick={onDownloadErrorReport} className={styles.btnSecondary}>
              <Download size={13} /> Export Errors (.xlsx)
            </button>
            <button type="button" onClick={onDownloadInvalidRowsOnly} className={styles.btnDangerOutline}>
              <Download size={13} /> Invalid Rows Only
            </button>
            <button type="button" onClick={onPurgeAllInvalidRows} className={styles.btnDangerOutline}>
              <Trash2 size={13} /> Purge All Invalid Rows
            </button>
          </div>
        )}
      </div>

      {filteredErrors && filteredErrors.length > 0 ? (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead className={styles.thead}>
              <tr>
                <th className={styles.th} style={{ width: '120px' }}>Sheet</th>
                <th className={styles.th} style={{ width: '90px' }}>Row #</th>
                <th className={styles.th} style={{ width: '140px' }}>Field / Column</th>
                <th className={styles.th} style={{ width: '160px' }}>Current Value</th>
                <th className={styles.th}>Validation Message</th>
                <th className={styles.th} style={{ width: '80px', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredErrors.map((err, idx) => {
                const sheet = err.sheet_name || err.SheetName || err.sheet || 'PurchaseOrders';
                const row = err.row_index || err.row_num || err.row || idx + 2;
                const field = err.field || err.col_name || err.column || '-';
                const val = err.value !== undefined ? String(err.value) : err.col_val !== undefined ? String(err.col_val) : '-';
                const msg = err.message || err.error || 'Validation error';

                return (
                  <tr key={`${sheet}-${row}-${field}-${idx}`} className={styles.tr} style={{ backgroundColor: idx % 2 === 0 ? '#ffffff' : '#fcfcfc' }}>
                    <td className={styles.td} style={{ fontWeight: 600 }}>{sheet}</td>
                    <td className={styles.td} style={{ fontFamily: 'monospace', fontWeight: 600, color: '#0284c7' }}>Row {row}</td>
                    <td className={styles.td} style={{ fontWeight: 600, color: '#475569' }}><code>{field}</code></td>
                    <td className={styles.td} style={{ color: '#64748b', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={val}>
                      {val || <span style={{ color: '#cbd5e1', fontStyle: 'italic' }}>&lt;empty&gt;</span>}
                    </td>
                    <td className={styles.td} style={{ color: '#b91c1c' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <ShieldAlert size={14} color="#dc2626" style={{ flexShrink: 0 }} />
                        <span>{msg}</span>
                      </div>
                    </td>
                    <td className={styles.td} style={{ textAlign: 'center' }}>
                      <button
                        type="button"
                        onClick={() => onRemoveSingleInvalidRow(err)}
                        style={{ border: 'none', background: 'none', color: '#94a3b8', cursor: 'pointer', padding: '0.2rem' }}
                        title="Remove this invalid row"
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
        <div className={styles.emptySuccess}>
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
