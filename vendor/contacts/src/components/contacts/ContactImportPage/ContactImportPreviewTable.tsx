import React, { useState } from 'react';
import { Search, Download } from 'lucide-react';
import { contactImportStyles } from './ContactImport.styles';
import { ContactImportPreviewTableProps } from './ContactImportTables.types';

export const ContactImportPreviewTable: React.FC<ContactImportPreviewTableProps> = ({
  parsedDataSummary,
  onDownloadCleanedExcel,
}) => {
  const [selectedSheet, setSelectedSheet] = useState<'contacts' | 'organisations' | 'addresses'>('contacts');
  const [previewSearch, setPreviewSearch] = useState('');

  const currentRows = parsedDataSummary[selectedSheet] || [];

  const filteredRows = currentRows.filter((r) => {
    if (!previewSearch) return true;
    const q = previewSearch.toLowerCase();
    return Object.values(r).some((v) => String(v).toLowerCase().includes(q));
  });

  const getDisplayColumns = () => {
    if (currentRows.length === 0) return [];
    if (selectedSheet === 'contacts') {
      const preferred = ['DisplayName', 'Phone', 'Phone2', 'Email', 'OrganisationName', 'Designation'];
      const present = preferred.filter(k => currentRows.some(r => r[k] !== undefined && r[k] !== null && String(r[k]).trim() !== ''));
      if (present.length > 0) return present;
    } else if (selectedSheet === 'organisations') {
      const preferred = ['Name', 'Code', 'GST', 'PAN', 'PrimaryContactName', 'PrimaryContactPhone', 'PrimaryContactEmail'];
      const present = preferred.filter(k => currentRows.some(r => r[k] !== undefined && r[k] !== null && String(r[k]).trim() !== ''));
      if (present.length > 0) return present;
    }
    return Object.keys(currentRows[0]).filter(k => !k.startsWith('__')).slice(0, 10);
  };

  const columns = getDisplayColumns();

  return (
    <div>
      <div style={contactImportStyles.tableHeaderBar}>
        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          {[
            { id: 'contacts', label: 'Contacts / People', count: (parsedDataSummary.contacts || []).length },
            { id: 'organisations', label: 'Organisations (Optional)', count: (parsedDataSummary.organisations || []).length },
            { id: 'addresses', label: 'Addresses', count: (parsedDataSummary.addresses || []).length },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedSheet(tab.id as any)}
              style={selectedSheet === tab.id ? contactImportStyles.tabBtnActive : contactImportStyles.tabBtnInactive}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <div style={contactImportStyles.searchContainer}>
            <Search size={14} style={contactImportStyles.searchIcon} />
            <input
              type="text"
              placeholder={`Search ${selectedSheet}...`}
              value={previewSearch}
              onChange={(e) => setPreviewSearch(e.target.value)}
              style={contactImportStyles.searchInput}
            />
          </div>
          <button
            type="button"
            onClick={onDownloadCleanedExcel}
            style={contactImportStyles.btnPrimaryOutline}
            title="Export currently sanitized rows to a cleaned multi-sheet workbook"
          >
            <Download size={13} /> Export Cleaned (.xlsx)
          </button>
        </div>
      </div>

      <div style={contactImportStyles.tableScrollContainer}>
        <table style={contactImportStyles.table}>
          <thead style={contactImportStyles.theadSticky}>
            <tr>
              <th style={{ ...contactImportStyles.th, width: '50px' }}>#</th>
              {columns.map((c) => (
                <th key={c} style={{ ...contactImportStyles.th, whiteSpace: 'nowrap' }}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} style={contactImportStyles.emptyStateTd}>
                  No staged records found in {selectedSheet}.
                </td>
              </tr>
            ) : (
              filteredRows.map((row, idx) => (
                <tr key={idx} style={idx % 2 === 0 ? contactImportStyles.trEven : contactImportStyles.trOdd}>
                  <td style={{ ...contactImportStyles.td, fontFamily: 'monospace', color: '#94a3b8' }}>
                    {idx + 1}
                  </td>
                  {columns.map((c) => (
                    <td key={c} style={{ ...contactImportStyles.td, color: '#1e293b', whiteSpace: 'nowrap' }}>
                      {row[c] !== undefined && row[c] !== null && String(row[c]).trim() !== '' ? String(row[c]) : '-'}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ContactImportPreviewTable;
