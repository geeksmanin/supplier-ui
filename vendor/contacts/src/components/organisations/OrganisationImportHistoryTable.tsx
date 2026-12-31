import React from 'react';
import { Download, RefreshCw, Clock, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

export interface ImportJobLog {
  id: string;
  entity_type: string;
  filename: string;
  status: string; // 'success' | 'partial' | 'failed' | 'processing'
  processed_rows: number;
  total_rows: number;
  errors_count: number;
  error_sheet_key?: string;
  created_at: string;
}

export interface OrganisationImportHistoryTableProps {
  historyJobs: ImportJobLog[];
  loadingHistory: boolean;
  onRefreshHistory: () => void;
  onDownloadErrorSheet?: (job: ImportJobLog) => void;
}

export const OrganisationImportHistoryTable: React.FC<OrganisationImportHistoryTableProps> = ({
  historyJobs,
  loadingHistory,
  onRefreshHistory,
  onDownloadErrorSheet,
}) => {
  const getStatusBadge = (status: string) => {
    const s = String(status || '').toLowerCase();
    if (s === 'success' || s === 'completed') {
      return (
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.25rem',
          backgroundColor: '#dcfce7',
          color: '#15803d',
          padding: '2px 8px',
          borderRadius: '6px',
          fontSize: '0.75rem',
          fontWeight: 700,
        }}>
          <CheckCircle2 size={12} />
          <span>SUCCESS</span>
        </span>
      );
    }
    if (s === 'partial') {
      return (
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.25rem',
          backgroundColor: '#fef3c7',
          color: '#b45309',
          padding: '2px 8px',
          borderRadius: '6px',
          fontSize: '0.75rem',
          fontWeight: 700,
        }}>
          <AlertTriangle size={12} />
          <span>PARTIAL</span>
        </span>
      );
    }
    if (s === 'processing' || s === 'pending') {
      return (
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.25rem',
          backgroundColor: '#e0f2fe',
          color: '#0284c7',
          padding: '2px 8px',
          borderRadius: '6px',
          fontSize: '0.75rem',
          fontWeight: 700,
        }}>
          <RefreshCw size={12} className="spin-animation" />
          <span>PROCESSING</span>
        </span>
      );
    }
    return (
      <span style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.25rem',
        backgroundColor: '#fee2e2',
        color: '#dc2626',
        padding: '2px 8px',
        borderRadius: '6px',
        fontSize: '0.75rem',
        fontWeight: 700,
      }}>
        <XCircle size={12} />
        <span>FAILED</span>
      </span>
    );
  };

  return (
    <div>
      {/* History Header Bar */}
      <div style={{
        padding: '0.75rem 1.5rem',
        borderBottom: '1px solid #f1f5f9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fafafa',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={16} color="#0284c7" />
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>
            Import History & Background Logs ({historyJobs.length})
          </span>
        </div>

        <button
          onClick={onRefreshHistory}
          disabled={loadingHistory}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            backgroundColor: '#ffffff',
            border: '1px solid #cbd5e1',
            color: '#475569',
            padding: '0.35rem 0.75rem',
            borderRadius: '6px',
            fontSize: '0.775rem',
            fontWeight: 600,
            cursor: loadingHistory ? 'not-allowed' : 'pointer',
          }}
        >
          <RefreshCw size={13} className={loadingHistory ? 'animate-spin' : undefined} />
          <span>Refresh Logs</span>
        </button>
      </div>

      {/* History Table */}
      {historyJobs.length > 0 ? (
        <div style={{ overflowX: 'auto', maxHeight: '450px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0', position: 'sticky', top: 0 }}>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#475569', width: '160px' }}>Date & Time</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#475569', width: '130px' }}>Entity</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#475569' }}>Filename</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#475569', width: '130px' }}>Status</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#475569', width: '140px' }}>Processed Rows</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#475569', width: '110px' }}>Errors</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#475569', width: '120px', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {historyJobs.map((job) => (
                <tr key={job.id} style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: '#ffffff' }}>
                  <td style={{ padding: '0.75rem 1rem', color: '#64748b', fontSize: '0.8rem' }}>
                    {job.created_at ? new Date(job.created_at).toLocaleString() : 'Recent'}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#0f172a', textTransform: 'capitalize' }}>
                    {job.entity_type || 'Organisations'}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', color: '#334155', fontWeight: 600 }}>
                    {job.filename || 'Uploaded_Organisations.xlsx'}
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    {getStatusBadge(job.status)}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 700, color: '#0f172a' }}>
                    {job.processed_rows || 0} / {job.total_rows || 0}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 700, color: job.errors_count > 0 ? '#dc2626' : '#16a34a' }}>
                    {job.errors_count || 0}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
                    {job.errors_count > 0 && onDownloadErrorSheet && (
                      <button
                        onClick={() => onDownloadErrorSheet(job)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.2rem',
                          backgroundColor: '#fef2f2',
                          color: '#dc2626',
                          border: '1px solid #fca5a5',
                          padding: '0.25rem 0.6rem',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                        title="Download error sheet for this import job"
                      >
                        <Download size={12} />
                        <span>Errors</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ padding: '3rem 2rem', textAlign: 'center' }}>
          <Clock size={40} color="#94a3b8" style={{ margin: '0 auto 1rem' }} />
          <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#475569', margin: '0 0 0.5rem' }}>
            No Import History Logged Yet
          </h4>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: 0 }}>
            Past file upload jobs and background execution logs will appear here.
          </p>
        </div>
      )}
    </div>
  );
};
