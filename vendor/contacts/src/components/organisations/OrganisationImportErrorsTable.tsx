import React from 'react';
import { Search, ShieldAlert, Download, Trash2, CheckCircle2 } from 'lucide-react';

export interface OrganisationImportErrorsTableProps {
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
  onDownloadCleanedExcel: () => void;
}

export const OrganisationImportErrorsTable: React.FC<OrganisationImportErrorsTableProps> = ({
  errors,
  filteredErrors,
  selectedSheetFilter,
  setSelectedSheetFilter,
  errorSearchQuery,
  setErrorSearchQuery,
  isImportValidating,
  onPurgeAllInvalidRows,
  onRemoveSingleInvalidRow,
  onDownloadErrorReport,
  onDownloadInvalidRowsOnly,
  onDownloadCleanedExcel,
}) => {
  const [expandedRowIdx, setExpandedRowIdx] = React.useState<number | null>(null);

  return (
    <div>
      {/* Controls Bar: Sheet Filter & Search / Actions */}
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
            { id: 'organisations', label: 'Organisations' },
            { id: 'contacts', label: 'Contacts' },
            { id: 'addresses', label: 'Addresses' },
          ].map((sheet) => {
            const count = sheet.id === 'all'
              ? (errors || []).length
              : (errors || []).filter((e: any) => {
                  const sName = String(e.sheet_name || e.SheetName || e.sheet || '').toLowerCase();
                  return sName.includes(sheet.id.replace(/s$/, ''));
                }).length;

            return (
              <button
                key={sheet.id}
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
                }}
              />
            </div>

            <button
              onClick={onPurgeAllInvalidRows}
              disabled={isImportValidating}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                backgroundColor: '#dc2626',
                color: '#ffffff',
                border: 'none',
                padding: '0.4rem 0.75rem',
                borderRadius: '6px',
                fontSize: '0.775rem',
                fontWeight: 700,
                cursor: isImportValidating ? 'not-allowed' : 'pointer',
                boxShadow: '0 2px 4px rgba(220,38,38,0.2)',
                opacity: isImportValidating ? 0.7 : 1,
              }}
            >
              <Trash2 size={13} />
              <span>Purge Invalid Rows ({errors.length})</span>
            </button>

            <button
              onClick={onDownloadInvalidRowsOnly}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                backgroundColor: '#ffffff',
                border: '1px solid #cbd5e1',
                color: '#0284c7',
                padding: '0.4rem 0.75rem',
                borderRadius: '6px',
                fontSize: '0.775rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Download size={13} />
              <span>Download Invalid Rows Only</span>
            </button>

            <button
              onClick={onDownloadCleanedExcel}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                backgroundColor: '#ffffff',
                border: '1px solid #10b981',
                color: '#10b981',
                padding: '0.4rem 0.75rem',
                borderRadius: '6px',
                fontSize: '0.775rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Download size={13} />
              <span>Download Updated Sheet</span>
            </button>

            <button
              onClick={onDownloadErrorReport}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                backgroundColor: '#ffffff',
                border: '1px solid #fca5a5',
                color: '#dc2626',
                padding: '0.4rem 0.75rem',
                borderRadius: '6px',
                fontSize: '0.775rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Download size={13} />
              <span>Export Errors</span>
            </button>
          </div>
        )}
      </div>

      {/* Errors Table */}
      {filteredErrors.length > 0 ? (
        <div style={{ overflowX: 'auto', maxHeight: '450px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ backgroundColor: '#fff9db', borderBottom: '2px solid #ffe066', position: 'sticky', top: 0 }}>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#856404', width: '120px' }}>Sheet</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#856404', width: '90px' }}>Row Index</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#856404', width: '180px' }}>Field</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#856404', width: '200px' }}>Invalid Input Value</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#856404' }}>Validation Reason / Correction Guide</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#856404', width: '150px', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredErrors.map((err: any, idx: number) => {
                const isExpanded = expandedRowIdx === idx;
                const rowData = err.row_data || err.RowData || null;

                return (
                  <React.Fragment key={idx}>
                    <tr style={{
                      borderBottom: '1px solid #f1f5f9',
                      backgroundColor: isExpanded ? '#f0f9ff' : (idx % 2 === 0 ? '#ffffff' : '#fffdf5'),
                      transition: 'background-color 0.15s',
                    }}>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: '#334155' }}>
                        <span style={{
                          backgroundColor: '#f1f5f9',
                          padding: '2px 8px',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                        }}>
                          {err.sheet_name || err.SheetName || err.sheet || 'N/A'}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 800, color: '#0f172a' }}>
                        #{err.row_index ?? err.RowIndex ?? 'N/A'}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#dc2626' }}>
                        {err.field || err.Field}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', color: '#475569', backgroundColor: 'rgba(239, 68, 68, 0.05)' }}>
                        {String(err.value ?? err.Value ?? '--')}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: '#991b1b', fontWeight: 600 }}>
                        {err.message || err.Message}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'center', display: 'flex', gap: '0.4rem', justifyContent: 'center', alignItems: 'center' }}>
                        {rowData && (
                          <button
                            onClick={() => setExpandedRowIdx(isExpanded ? null : idx)}
                            style={{
                              backgroundColor: isExpanded ? '#0284c7' : '#e0f2fe',
                              color: isExpanded ? '#ffffff' : '#0369a1',
                              border: '1px solid #bae6fd',
                              padding: '0.25rem 0.5rem',
                              borderRadius: '6px',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                            title="Inspect complete spreadsheet row data"
                          >
                            {isExpanded ? 'Hide' : 'Inspect'}
                          </button>
                        )}
                        <button
                          onClick={() => onRemoveSingleInvalidRow(err)}
                          disabled={isImportValidating}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.2rem',
                            backgroundColor: '#fee2e2',
                            color: '#dc2626',
                            border: '1px solid #fca5a5',
                            padding: '0.25rem 0.5rem',
                            borderRadius: '6px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            cursor: isImportValidating ? 'not-allowed' : 'pointer',
                          }}
                          title="Remove this invalid row from import"
                        >
                          <Trash2 size={12} />
                          <span>Remove</span>
                        </button>
                      </td>
                    </tr>
                    {isExpanded && rowData && (
                      <tr style={{ backgroundColor: '#f0f9ff' }}>
                        <td colSpan={6} style={{ padding: '0.85rem 1.25rem 1.25rem', borderBottom: '2px solid #bae6fd' }}>
                          <div style={{ fontWeight: 700, fontSize: '0.8rem', color: '#0369a1', marginBottom: '0.6rem' }}>
                            📄 Complete Spreadsheet Row Snapshot (Row #{err.row_index ?? err.RowIndex})
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '0.5rem' }}>
                            {Object.entries(rowData).map(([k, v]) => {
                              const isErrorField = k.toLowerCase() === String(err.field || err.Field || '').toLowerCase();
                              return (
                                <div
                                  key={k}
                                  style={{
                                    backgroundColor: isErrorField ? '#fef2f2' : '#ffffff',
                                    border: isErrorField ? '1px solid #fca5a5' : '1px solid #e2e8f0',
                                    padding: '0.4rem 0.6rem',
                                    borderRadius: '6px',
                                    fontSize: '0.75rem',
                                  }}
                                >
                                  <div style={{ fontWeight: 700, color: isErrorField ? '#dc2626' : '#64748b', fontSize: '0.7rem' }}>{k}</div>
                                  <div style={{ color: isErrorField ? '#dc2626' : '#0f172a', fontWeight: isErrorField ? 800 : 500, wordBreak: 'break-all' }}>
                                    {String(v ?? '--')}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ padding: '3rem 2rem', textAlign: 'center' }}>
          <CheckCircle2 size={42} color="#16a34a" style={{ margin: '0 auto 1rem' }} />
          <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#15803d', margin: '0 0 0.5rem' }}>
            No Validation Blockers Found!
          </h4>
          <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>
            All rows across your Excel sheets passed format, reference, and relational validation.
          </p>
        </div>
      )}
    </div>
  );
};
