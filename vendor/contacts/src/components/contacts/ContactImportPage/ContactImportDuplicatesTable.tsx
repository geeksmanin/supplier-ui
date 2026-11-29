import React from 'react';
import { ShieldAlert, CheckCircle2, Trash2 } from 'lucide-react';
import { contactImportStyles } from './ContactImport.styles';
import { ContactImportDuplicatesTableProps } from './ContactImportTables.types';

export const ContactImportDuplicatesTable: React.FC<ContactImportDuplicatesTableProps> = ({
  duplicateRecords,
  onDeduplicateKeepFirst,
  onRemoveSingleDuplicateRow,
}) => {
  return (
    <div>
      <div style={contactImportStyles.tableHeaderBar}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldAlert size={16} style={{ color: '#ea580c' }} />
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
            Found {duplicateRecords.length} conflicting duplicate entries
          </span>
          <span style={{ fontSize: '0.775rem', color: '#64748b' }}>
            (Same PAN, GSTIN, Code, Phone, or Email appearing multiple times)
          </span>
        </div>

        {duplicateRecords.length > 0 && (
          <button
            type="button"
            onClick={onDeduplicateKeepFirst}
            style={contactImportStyles.btnWarningFilled}
            title="Automatically discard redundant occurrences, keeping the 1st row"
          >
            <CheckCircle2 size={13} /> Deduplicate (Keep First)
          </button>
        )}
      </div>

      <div style={contactImportStyles.tableScrollContainer}>
        <table style={contactImportStyles.table}>
          <thead style={contactImportStyles.theadSticky}>
            <tr>
              <th style={{ ...contactImportStyles.th, width: '100px' }}>Duplicate Row</th>
              <th style={{ ...contactImportStyles.th, width: '100px' }}>First Seen At</th>
              <th style={{ ...contactImportStyles.th, width: '140px' }}>Sheet</th>
              <th style={{ ...contactImportStyles.th, width: '150px' }}>Matching Field</th>
              <th style={contactImportStyles.th}>Duplicate Key Value</th>
              <th style={{ ...contactImportStyles.thCenter, width: '90px' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {duplicateRecords.length === 0 ? (
              <tr>
                <td colSpan={6} style={contactImportStyles.emptyStateTd}>
                  <div style={contactImportStyles.emptyStateCol}>
                    <CheckCircle2 size={32} style={{ color: '#16a34a' }} />
                    <span style={contactImportStyles.emptyStateTitle}>No Duplicate Keys Found</span>
                    <span style={contactImportStyles.emptyStateSubtitle}>All contact codes, PANs, GSTINs, and identifiers are distinct!</span>
                  </div>
                </td>
              </tr>
            ) : (
              duplicateRecords.map((dup, idx) => (
                <tr key={idx} style={idx % 2 === 0 ? contactImportStyles.trEven : contactImportStyles.trOdd}>
                  <td style={contactImportStyles.tdRowNumberWarn}>
                    Row #{dup.duplicate_row_index}
                  </td>
                  <td style={contactImportStyles.tdRowNumberSuccess}>
                    Row #{dup.first_row_index}
                  </td>
                  <td style={contactImportStyles.td}>
                    <span style={contactImportStyles.sheetTagBadge}>
                      {dup.sheet_name}
                    </span>
                  </td>
                  <td style={contactImportStyles.tdFieldName}>
                    {dup.field}
                  </td>
                  <td style={contactImportStyles.tdValueMonospace}>
                    {dup.value}
                  </td>
                  <td style={contactImportStyles.tdCenter}>
                    <button
                      type="button"
                      onClick={() => onRemoveSingleDuplicateRow(dup)}
                      style={contactImportStyles.actionIconBtn}
                      title="Discard this duplicate entry"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ContactImportDuplicatesTable;
