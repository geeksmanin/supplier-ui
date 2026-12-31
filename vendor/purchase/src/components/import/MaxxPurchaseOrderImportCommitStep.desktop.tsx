import React from 'react';
import { CheckCircle2, ShieldAlert, Download, RefreshCw } from 'lucide-react';
import styles from './MaxxPurchaseOrderImport.module.css';

interface CommitStepProps {
  importProgress: {
    processed: number;
    total: number;
    status: string;
    errors_count: number;
    error_sheet_link: string;
  };
  totalOrders: number;
  onGoBack: () => void;
  handleReset: () => void;
}

export const MaxxPurchaseOrderImportCommitStepDesktop: React.FC<CommitStepProps> = ({
  importProgress,
  totalOrders,
  onGoBack,
  handleReset,
}) => (
  <div className={styles.card} style={{ padding: '3rem 2rem', maxWidth: '680px', margin: '2rem auto', textAlign: 'center' }}>
    {importProgress.status === 'processing' || importProgress.status === 'idle' ? (
      <div>
        <RefreshCw size={48} color="#0284c7" style={{ animation: 'spin 1s linear infinite', margin: '0 auto 1rem auto' }} />
        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 0.5rem 0', color: '#0f172a' }}>
          Processing Purchase Orders Batch...
        </h3>
        <p style={{ fontSize: '0.875rem', color: '#64748b', margin: '0 0 2rem 0' }}>
          Ingesting into SQLite staging, validating declarative constraints, resolving suppliers, and committing orders.
        </p>

        <div style={{ width: '100%', height: '8px', backgroundColor: '#e2e8f0', borderRadius: '4px', overflow: 'hidden', marginBottom: '0.75rem' }}>
          <div
            style={{
              width: `${importProgress.total > 0 ? Math.min(100, Math.round((importProgress.processed / importProgress.total) * 100)) : 10}%`,
              height: '100%',
              backgroundColor: '#0284c7',
              transition: 'width 0.3s ease',
            }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.775rem', color: '#64748b' }}>
          <span>Processed: {importProgress.processed} rows</span>
          <span>Total: {importProgress.total || totalOrders} rows</span>
        </div>
      </div>
    ) : importProgress.status === 'success' || importProgress.status === 'completed' ? (
      <div>
        <CheckCircle2 size={56} color="#16a34a" style={{ margin: '0 auto 1rem auto' }} />
        <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 0.5rem 0', color: '#0f172a' }}>
          Import Completed Successfully!
        </h3>
        <p style={{ fontSize: '0.9rem', color: '#64748b', margin: '0 0 2rem 0' }}>
          All purchase orders and line items were ingested into the database without errors.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
          <button type="button" onClick={onGoBack} className={styles.btnPrimary}>
            View Purchase Orders →
          </button>
          <button type="button" onClick={handleReset} className={styles.btnSecondary}>
            Import Another File
          </button>
        </div>
      </div>
    ) : (
      <div>
        <ShieldAlert size={56} color="#dc2626" style={{ margin: '0 auto 1rem auto' }} />
        <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 0.5rem 0', color: '#0f172a' }}>
          Import Finished with Warnings or Errors
        </h3>
        <p style={{ fontSize: '0.9rem', color: '#64748b', margin: '0 0 1.5rem 0' }}>
          Status: <strong>{importProgress.status.toUpperCase()}</strong>. {importProgress.errors_count || 0} row(s) failed validation or database constraints.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
          {importProgress.error_sheet_link && (
            <a
              href={importProgress.error_sheet_link}
              target="_blank"
              rel="noreferrer"
              className={styles.btnDangerOutline}
              style={{ padding: '0.65rem 1.25rem', textDecoration: 'none', backgroundColor: '#dc2626', color: '#ffffff' }}
            >
              <Download size={14} /> Download Error Spreadsheet
            </a>
          )}
          <button type="button" onClick={onGoBack} className={styles.btnSecondary}>
            Back to Purchase Orders
          </button>
        </div>
      </div>
    )}
  </div>
);
