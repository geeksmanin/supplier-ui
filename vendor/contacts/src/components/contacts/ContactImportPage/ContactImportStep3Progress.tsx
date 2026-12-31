import React from 'react';
import { CheckCircle2, RefreshCw, AlertTriangle } from 'lucide-react';
import { contactImportStyles } from './ContactImport.styles';

export interface ContactImportStep3ProgressProps {
  importProgress: {
    status: string;
    processed: number;
    total: number;
    errors_count: number;
  };
  handleReset: () => void;
  onGoBack: () => void;
}

export const ContactImportStep3Progress: React.FC<ContactImportStep3ProgressProps> = ({
  importProgress,
  handleReset,
  onGoBack,
}) => (
  <div style={contactImportStyles.step3Container}>
    <div style={contactImportStyles.step3Card}>
      {importProgress.status === 'processing' ? (
        <div>
          <div style={{
            ...contactImportStyles.step3IconBox,
            backgroundColor: '#e0f2fe',
            color: '#0284c7',
          }}>
            <RefreshCw size={32} className="animate-spin" />
          </div>
          <h2 style={contactImportStyles.step3Title}>
            Staging Ingestion in Progress...
          </h2>
          <p style={contactImportStyles.step3Subtitle}>
            Processing SQLite staged batches, resolving entity keys, and executing multi-tenant commit.
          </p>

          {/* Progress Bar */}
          <div style={contactImportStyles.progressBarBg}>
            <div style={{
              height: '100%',
              backgroundColor: '#0284c7',
              width: `${importProgress.total > 0 ? Math.min(100, Math.round((importProgress.processed / importProgress.total) * 100)) : 45}%`,
              transition: 'width 0.3s ease',
            }} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#64748b' }}>
            <span>Processed: <b>{importProgress.processed}</b> of <b>{importProgress.total}</b></span>
            <span>Errors: <b style={{ color: importProgress.errors_count > 0 ? '#dc2626' : '#16a34a' }}>{importProgress.errors_count}</b></span>
          </div>
        </div>
      ) : (
        <div>
          <div style={{
            ...contactImportStyles.step3IconBox,
            backgroundColor: importProgress.errors_count > 0 && importProgress.processed === 0 ? '#fee2e2' : '#dcfce7',
            color: importProgress.errors_count > 0 && importProgress.processed === 0 ? '#dc2626' : '#16a34a',
          }}>
            {importProgress.errors_count > 0 && importProgress.processed === 0 ? (
              <AlertTriangle size={32} />
            ) : (
              <CheckCircle2 size={32} />
            )}
          </div>
          <h2 style={contactImportStyles.step3Title}>
            {importProgress.errors_count > 0 && importProgress.processed === 0
              ? 'Import Execution Failed'
              : 'Contacts & Organisations Ingestion Completed!'}
          </h2>
          <p style={contactImportStyles.step3Subtitle}>
            {importProgress.errors_count > 0 && importProgress.processed === 0
              ? 'The batch could not be committed. Please inspect error details.'
              : `Successfully ingested records into your tenant workspace.`}
          </p>

          <div style={contactImportStyles.step3SummaryBox}>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Imported</span>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#16a34a' }}>{importProgress.processed}</span>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Failed / Skipped</span>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: importProgress.errors_count > 0 ? '#dc2626' : '#64748b' }}>
                {importProgress.errors_count}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
            <button
              type="button"
              onClick={handleReset}
              style={{
                padding: '0.65rem 1.25rem',
                backgroundColor: '#ffffff',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: '#475569',
                cursor: 'pointer',
              }}
            >
              Import Another Dataset
            </button>
            <button
              type="button"
              onClick={onGoBack}
              style={{
                padding: '0.65rem 1.5rem',
                backgroundColor: '#0284c7',
                border: 'none',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: 700,
                color: '#ffffff',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(2,132,199,0.25)',
              }}
            >
              View Contacts List
            </button>
          </div>
        </div>
      )}
    </div>
  </div>
);
