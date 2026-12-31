import React from 'react';
import { Download, Clock } from 'lucide-react';
import type { ImportJobLog } from './MaxxPurchaseOrderImport.types';
import styles from './MaxxPurchaseOrderImport.module.css';

export interface PurchaseOrderImportHistoryTableProps {
  historyJobs: ImportJobLog[];
  loadingHistory: boolean;
  onRefreshHistory: () => void;
  onDownloadErrorSheet?: (job: ImportJobLog) => void;
}

export const PurchaseOrderImportHistoryTable: React.FC<PurchaseOrderImportHistoryTableProps> = ({
  historyJobs,
  loadingHistory,
  onDownloadErrorSheet,
}) => {
  if (loadingHistory) {
    return (
      <div style={{ padding: '1.25rem' }} aria-busy="true">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className={styles.skeletonRow} />
        ))}
      </div>
    );
  }

  if (!historyJobs || historyJobs.length === 0) {
    return (
      <div className={styles.emptyState}>
        <Clock size={32} color="#94a3b8" style={{ margin: '0 auto 0.75rem auto' }} />
        <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 600, color: '#334155' }}>No Prior Import Records</h4>
        <p style={{ margin: '0.35rem 0 0 0', fontSize: '0.825rem' }}>
          Historical batches, error workbooks, and processing logs will be listed here.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead className={styles.thead}>
          <tr>
            <th className={styles.th}>Job ID</th>
            <th className={styles.th}>Date</th>
            <th className={styles.th}>File</th>
            <th className={styles.th}>Status</th>
            <th className={styles.th}>Imported</th>
            <th className={styles.th}>Errors</th>
            <th className={styles.th} style={{ textAlign: 'center' }}>Error Report</th>
          </tr>
        </thead>
        <tbody>
          {historyJobs.map((job) => {
            const isSuccess = job.status === 'success' || job.status === 'completed';
            const isPartial = job.status === 'partial';

            return (
              <tr key={job.id || job.job_id} className={styles.tr}>
                <td className={styles.td} style={{ fontFamily: 'monospace', fontWeight: 600, color: '#0284c7' }}>
                  {(job.job_id || job.id || '').substring(0, 8)}...
                </td>
                <td className={styles.td} style={{ color: '#64748b' }}>
                  {job.created_at ? new Date(job.created_at).toLocaleString() : '-'}
                </td>
                <td className={styles.td}>{job.filename || 'purchase_orders.xlsx'}</td>
                <td className={styles.td}>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '0.15rem 0.5rem',
                      borderRadius: '12px',
                      fontSize: '0.725rem',
                      fontWeight: 700,
                      backgroundColor: isSuccess ? '#ecfdf5' : isPartial ? '#fffbeb' : '#fef2f2',
                      color: isSuccess ? '#059669' : isPartial ? '#d97706' : '#dc2626',
                    }}
                  >
                    {job.status?.toUpperCase() || 'COMPLETED'}
                  </span>
                </td>
                <td className={styles.td} style={{ fontWeight: 600, color: '#059669' }}>
                  {job.imported_rows ?? job.total_rows ?? '-'}
                </td>
                <td className={styles.td} style={{ fontWeight: 600, color: job.failed_rows ? '#dc2626' : '#64748b' }}>
                  {job.failed_rows ?? 0}
                </td>
                <td className={styles.td} style={{ textAlign: 'center' }}>
                  {job.error_sheet_link && onDownloadErrorSheet ? (
                    <button type="button" onClick={() => onDownloadErrorSheet(job)} className={styles.btnSecondary}>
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
