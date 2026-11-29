import React from 'react';
import { Search, Download, Trash2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { contactImportStyles } from './ContactImport.styles';
import { ContactImportErrorsTableProps } from './ContactImportTables.types';

export const ContactImportErrorsTable: React.FC<ContactImportErrorsTableProps> = ({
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
      <div style={contactImportStyles.tableHeaderBar}>
        <div style={contactImportStyles.tableFilterGroup}>
          <span style={contactImportStyles.filterLabel}>Filter by Sheet:</span>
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
                  return sName.includes(sheet.id.toLowerCase());
                }).length;

            return (
              <button
                key={sheet.id}
                type="button"
                onClick={() => setSelectedSheetFilter(sheet.id)}
                style={selectedSheetFilter === sheet.id ? contactImportStyles.filterPillActive : contactImportStyles.filterPillInactive}
              >
                {sheet.label} ({count})
              </button>
            );
          })}
        </div>

        {errors && errors.length > 0 && (
          <div style={contactImportStyles.actionsGroup}>
            <div style={contactImportStyles.searchContainer}>
              <Search size={14} style={contactImportStyles.searchIcon} />
              <input
                type="text"
                placeholder="Search error..."
                value={errorSearchQuery}
                onChange={(e) => setErrorSearchQuery(e.target.value)}
                style={contactImportStyles.searchInput}
              />
            </div>
            <button
              type="button"
              onClick={onDownloadErrorReport}
              style={contactImportStyles.btnSecondary}
              title="Download full error summary report"
            >
              <Download size={13} /> Export Errors (.xlsx)
            </button>
            <button
              type="button"
              onClick={onDownloadInvalidRowsOnly}
              style={contactImportStyles.btnDangerOutline}
              title="Download only rows that failed validation"
            >
              <Download size={13} /> Invalid Rows Only (.xlsx)
            </button>
            <button
              type="button"
              onClick={onPurgeAllInvalidRows}
              style={contactImportStyles.btnDangerFilled}
              title="Discard all invalid rows from staging dataset"
            >
              <Trash2 size={13} /> Purge All Invalid Rows
            </button>
          </div>
        )}
      </div>

      <div style={contactImportStyles.tableScrollContainer}>
        <table style={contactImportStyles.table}>
          <thead style={contactImportStyles.theadSticky}>
            <tr>
              <th style={{ ...contactImportStyles.th, width: '70px' }}>Row</th>
              <th style={{ ...contactImportStyles.th, width: '130px' }}>Sheet</th>
              <th style={{ ...contactImportStyles.th, width: '140px' }}>Field / Code</th>
              <th style={{ ...contactImportStyles.th, width: '160px' }}>Rejected Value</th>
              <th style={contactImportStyles.th}>Validation Error / Reason</th>
              <th style={{ ...contactImportStyles.thCenter, width: '80px' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredErrors.length === 0 ? (
              <tr>
                <td colSpan={6} style={contactImportStyles.emptyStateTd}>
                  <div style={contactImportStyles.emptyStateCol}>
                    <CheckCircle2 size={32} style={{ color: '#16a34a' }} />
                    <span style={contactImportStyles.emptyStateTitle}>Zero Errors in Selected View</span>
                    <span style={contactImportStyles.emptyStateSubtitle}>
                      {errorSearchQuery ? 'No errors match your search query.' : 'All staged records satisfy schema validation constraints!'}
                    </span>
                  </div>
                </td>
              </tr>
            ) : (
              filteredErrors.map((err, idx) => {
                const rowNum = err.row_number || err.row || err.Row || idx + 1;
                const sheetName = err.sheet_name || err.SheetName || err.sheet || 'Organisations';
                const fieldName = err.field || err.Field || err.column || '-';
                const value = err.value !== undefined ? String(err.value) : (err.Value !== undefined ? String(err.Value) : '-');
                const message = err.message || err.Message || err.error || err.reason || 'Invalid data format';

                return (
                  <tr key={idx} style={idx % 2 === 0 ? contactImportStyles.trEven : contactImportStyles.trOdd}>
                    <td style={contactImportStyles.tdRowNumberError}>
                      #{rowNum}
                    </td>
                    <td style={contactImportStyles.td}>
                      <span style={contactImportStyles.sheetTagBadge}>
                        {sheetName}
                      </span>
                    </td>
                    <td style={contactImportStyles.tdFieldName}>
                      {fieldName}
                    </td>
                    <td style={contactImportStyles.tdValueMonospace}>
                      {value || '<empty>'}
                    </td>
                    <td style={contactImportStyles.tdErrorMessage}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <AlertTriangle size={13} style={{ flexShrink: 0 }} />
                        <span>{message}</span>
                      </div>
                    </td>
                    <td style={contactImportStyles.tdCenter}>
                      <button
                        type="button"
                        onClick={() => onRemoveSingleInvalidRow(err)}
                        style={contactImportStyles.actionIconBtn}
                        title="Remove this row from staging"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ContactImportErrorsTable;
