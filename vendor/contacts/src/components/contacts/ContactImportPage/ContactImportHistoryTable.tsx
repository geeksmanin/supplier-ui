import React from 'react';
import { Clock, RefreshCw, Download } from 'lucide-react';
import { contactImportStyles } from './ContactImport.styles';
import { ContactImportHistoryTableProps } from './ContactImportTables.types';

export const ContactImportHistoryTable: React.FC<ContactImportHistoryTableProps> = ({
  historyJobs,
  loadingHistory,
  onRefreshHistory,
  onDownloadErrorSheet,
  onRetryFailed,
}) => {
  const getStatusBadge = (status: string) => {
    const s = (status || '').toLowerCase();
    if (s === 'completed' || s === 'success') {
      return { bg: '#ecfdf5', text: '#059669', border: '#a7f3d0', label: 'COMPLETED' };
    }
    if (s === 'partially_completed' || s === 'partial') {
      return { bg: '#fffbeb', text: '#d97706', border: '#fde68a', label: 'PARTIAL' };
    }
    if (s === 'failed' || s === 'error') {
      return { bg: '#fef2f2', text: '#dc2626', border: '#fecaca', label: 'FAILED' };
    }
    return { bg: '#f1f5f9', text: '#475569', border: '#e2e8f0', label: s.toUpperCase() || 'PROCESSING' };
  };

  return (
    <div>
      <div style={contactImportStyles.tableHeaderBar}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={16} style={{ color: '#0284c7' }} />
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
            Previous Staging Ingestion Batches ({historyJobs.length})
          </span>
        </div>
        <button
          type="button"
          onClick={onRefreshHistory}
          disabled={loadingHistory}
          style={contactImportStyles.btnSecondary}
        >
          <RefreshCw size={13} className={loadingHistory ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <div style={contactImportStyles.tableScrollContainer}>
        <table style={contactImportStyles.table}>
          <thead style={contactImportStyles.theadSticky}>
            <tr>
              <th style={{ ...contactImportStyles.th, width: '180px' }}>Job ID</th>
              <th style={{ ...contactImportStyles.th, width: '150px' }}>Timestamp</th>
              <th style={{ ...contactImportStyles.th, width: '100px' }}>Total</th>
              <th style={{ ...contactImportStyles.th, width: '100px' }}>Imported</th>
              <th style={{ ...contactImportStyles.th, width: '100px' }}>Failed</th>
              <th style={{ ...contactImportStyles.th, width: '130px' }}>Status</th>
              <th style={{ ...contactImportStyles.thCenter, width: '140px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {historyJobs.length === 0 ? (
              <tr>
                <td colSpan={7} style={contactImportStyles.emptyStateTd}>
                  {loadingHistory ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '0.5rem 0' }}>
                      {[1, 2, 3].map((row) => (
                        <div key={row} className="animate-pulse" style={{ height: '24px', borderRadius: '6px', backgroundColor: '#e2e8f0' }} />
                      ))}
                    </div>
                  ) : 'No historical contact import jobs recorded.'}
                </td>
              </tr>
            ) : (
              historyJobs.map((job, idx) => {
                const badge = getStatusBadge(job.status);
                const dateStr = job.created_at ? new Date(job.created_at).toLocaleString() : '-';
                const rawJobRef = String(job.job_id || '').trim();
                const displayJobRef = rawJobRef && !/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(rawJobRef)
                  ? rawJobRef
                  : `Batch #${idx + 1}`;

                return (
                  <tr key={job.job_id || job.id || idx} style={idx % 2 === 0 ? contactImportStyles.trEven : contactImportStyles.trOdd}>
                    <td style={{ ...contactImportStyles.td, fontFamily: 'monospace', fontWeight: 600, color: '#0f172a' }}>
                      {displayJobRef}
                    </td>
                    <td style={{ ...contactImportStyles.td, color: '#64748b', fontSize: '0.775rem' }}>
                      {dateStr}
                    </td>
                    <td style={{ ...contactImportStyles.td, fontWeight: 600 }}>
                      {job.total_rows ?? '-'}
                    </td>
                    <td style={{ ...contactImportStyles.td, fontWeight: 600, color: '#16a34a' }}>
                      {job.imported_rows ?? '-'}
                    </td>
                    <td style={{ ...contactImportStyles.td, fontWeight: 600, color: (job.failed_rows || 0) > 0 ? '#dc2626' : '#64748b' }}>
                      {job.failed_rows ?? '0'}
                    </td>
                    <td style={contactImportStyles.td}>
                      <span style={{
                        padding: '0.2rem 0.55rem',
                        borderRadius: '4px',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        backgroundColor: badge.bg,
                        color: badge.text,
                        border: `1px solid ${badge.border}`,
                      }}>
                        {badge.label}
                      </span>
                    </td>
                    <td style={contactImportStyles.tdCenter}>
                      <div style={{ display: 'inline-flex', gap: '0.35rem', alignItems: 'center' }}>
                        {onDownloadErrorSheet && (job.failed_rows || 0) > 0 && (
                          <button
                            type="button"
                            onClick={() => onDownloadErrorSheet(job)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.2rem',
                              padding: '0.25rem 0.5rem',
                              backgroundColor: '#ffffff',
                              border: '1px solid #cbd5e1',
                              borderRadius: '4px',
                              fontSize: '0.7rem',
                              fontWeight: 600,
                              color: '#dc2626',
                              cursor: 'pointer',
                            }}
                            title="Download failed rows Excel report"
                          >
                            <Download size={11} /> Errors
                          </button>
                        )}
                        {onRetryFailed && (job.failed_rows || 0) > 0 && (
                          <button
                            type="button"
                            onClick={() => onRetryFailed(job)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.2rem',
                              padding: '0.25rem 0.5rem',
                              backgroundColor: '#eff6ff',
                              border: '1px solid #bfdbfe',
                              borderRadius: '4px',
                              fontSize: '0.7rem',
                              fontWeight: 600,
                              color: '#2563eb',
                              cursor: 'pointer',
                            }}
                            title="Retry failed items from this job"
                          >
                            <RefreshCw size={11} /> Retry
                          </button>
                        )}
                      </div>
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

export default ContactImportHistoryTable;
