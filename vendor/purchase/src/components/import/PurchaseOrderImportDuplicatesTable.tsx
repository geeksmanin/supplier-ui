import React from 'react';
import { Trash2, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { DuplicatePOItem } from './MaxxPurchaseOrderImport.types';
import styles from './MaxxPurchaseOrderImport.module.css';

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
      <div className={styles.emptySuccess}>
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
      <div className={styles.amberToolbar}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#b45309' }}>
          <AlertTriangle size={16} />
          <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>
            Found {duplicates.length} duplicate purchase order record(s) within the upload batch.
          </span>
        </div>
        <button
          type="button"
          onClick={onDeduplicateKeepFirst}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.4rem 0.85rem', backgroundColor: '#d97706', color: '#ffffff', border: 'none', borderRadius: '6px', fontSize: '0.775rem', fontWeight: 600, cursor: 'pointer' }}
        >
          Auto Deduplicate (Keep First Instance)
        </button>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead className={styles.thead}>
            <tr>
              <th className={styles.th}>Duplicate Identifier</th>
              <th className={styles.th}>First Seen Row</th>
              <th className={styles.th}>Duplicate Row</th>
              <th className={styles.th} style={{ textAlign: 'center' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {duplicates.map((dup, idx) => (
              <tr key={dup.id || idx} className={styles.tr}>
                <td className={styles.td} style={{ fontWeight: 600 }}>
                  <code>{dup.value}</code> ({dup.field})
                </td>
                <td className={styles.td} style={{ color: '#059669', fontWeight: 600 }}>
                  Row {dup.first_row_index}
                </td>
                <td className={styles.td} style={{ color: '#dc2626', fontWeight: 600 }}>
                  Row {dup.duplicate_row_index}
                </td>
                <td className={styles.td} style={{ textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={() => onRemoveSingleDuplicateRow(dup)}
                    style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}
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
