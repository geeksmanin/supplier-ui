import React from 'react';
import { Sparkles, Trash2, CheckCircle2 } from 'lucide-react';
import { DuplicateRecordItem } from './OrganisationImportPage';

export interface OrganisationImportDuplicatesTableProps {
  duplicateRecords: DuplicateRecordItem[];
  isImportValidating: boolean;
  onDeduplicateKeepFirst: () => void;
  onRemoveSingleDuplicateRow: (dup: DuplicateRecordItem) => void;
}

export const OrganisationImportDuplicatesTable: React.FC<OrganisationImportDuplicatesTableProps> = ({
  duplicateRecords,
  isImportValidating,
  onDeduplicateKeepFirst,
  onRemoveSingleDuplicateRow,
}) => {
  return (
    <div>
      {/* Duplicates Header Bar */}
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
        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#b45309' }}>
          Duplicate Record Conflicts ({duplicateRecords.length})
        </div>
        {duplicateRecords.length > 0 && (
          <button
            onClick={onDeduplicateKeepFirst}
            disabled={isImportValidating}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              backgroundColor: '#d97706',
              color: '#ffffff',
              border: 'none',
              padding: '0.45rem 0.85rem',
              borderRadius: '8px',
              fontSize: '0.8rem',
              fontWeight: 700,
              cursor: isImportValidating ? 'not-allowed' : 'pointer',
              boxShadow: '0 2px 4px rgba(217,119,6,0.2)',
              opacity: isImportValidating ? 0.7 : 1,
            }}
          >
            <Sparkles size={14} />
            <span>Deduplicate (Keep First) ({duplicateRecords.length})</span>
          </button>
        )}
      </div>

      {/* Duplicates Table */}
      {duplicateRecords.length > 0 ? (
        <div style={{ overflowX: 'auto', maxHeight: '450px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ backgroundColor: '#fffbeb', borderBottom: '2px solid #fde68a', position: 'sticky', top: 0 }}>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#b45309', width: '130px' }}>Sheet</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#b45309', width: '160px' }}>Unique Field</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#b45309', width: '200px' }}>Conflicting Value</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#b45309', width: '140px' }}>First Entry</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#b45309', width: '160px' }}>Duplicate Row</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#b45309', width: '140px', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {duplicateRecords.map((dup) => (
                <tr key={dup.id} style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: '#fffdf5' }}>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: '#334155' }}>
                    <span style={{ backgroundColor: '#fef3c7', color: '#92400e', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700 }}>
                      {dup.sheet_name}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#b45309' }}>
                    {dup.field}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', color: '#0f172a', fontWeight: 700 }}>
                    {dup.value}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', color: '#15803d', fontWeight: 700 }}>
                    Row #{dup.first_row_index} (Kept)
                  </td>
                  <td style={{ padding: '0.75rem 1rem', color: '#dc2626', fontWeight: 700 }}>
                    Row #{dup.duplicate_row_index} (Repeated)
                  </td>
                  <td style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
                    <button
                      onClick={() => onRemoveSingleDuplicateRow(dup)}
                      disabled={isImportValidating}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.2rem',
                        backgroundColor: '#fee2e2',
                        color: '#dc2626',
                        border: '1px solid #fca5a5',
                        padding: '0.25rem 0.65rem',
                        borderRadius: '6px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        cursor: isImportValidating ? 'not-allowed' : 'pointer',
                      }}
                      title="Remove this duplicate row"
                    >
                      <Trash2 size={12} />
                      <span>Remove</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ padding: '3rem 2rem', textAlign: 'center' }}>
          <CheckCircle2 size={42} color="#16a34a" style={{ margin: '0 auto 1rem' }} />
          <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#15803d', margin: '0 0 0.5rem' }}>
            No Duplicate Records Found!
          </h4>
          <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>
            All rows across your uploaded Excel sheets have unique identifiers.
          </p>
        </div>
      )}
    </div>
  );
};
