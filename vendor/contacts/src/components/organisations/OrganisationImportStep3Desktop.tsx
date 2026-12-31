import React from 'react';
import { CheckCircle2, ShieldAlert, Download, RefreshCw } from 'lucide-react';
import { organisationImportStyles } from './OrganisationImport.styles';

interface OrganisationImportStep3DesktopProps {
  importProgress: {
    status: string;
    processed: number;
    total: number;
    error_sheet_link?: string;
  };
  isImportValidating: boolean;
  parsedDataSummary: {
    organisations: any[];
    contacts: any[];
    addresses: any[];
  };
  onGoBack: () => void;
}

export const OrganisationImportStep3Desktop: React.FC<OrganisationImportStep3DesktopProps> = ({
  importProgress,
  isImportValidating,
  parsedDataSummary,
  onGoBack,
}) => (
  <div style={organisationImportStyles.step3Box}>
    {importProgress.status === 'processing' || importProgress.status === 'pending' || (!importProgress.status && isImportValidating) ? (
      <div>
        <div style={organisationImportStyles.step3IconCircle}>
          <RefreshCw size={36} className="animate-spin" />
        </div>
        <h2 style={organisationImportStyles.step3Heading}>
          Processing Import Job...
        </h2>
        <p style={organisationImportStyles.step3Text}>
          The SQLite staging engine and background worker are validating and importing records in chunks.
        </p>

        <div style={organisationImportStyles.progressBarContainer}>
          <div style={{
            backgroundColor: '#0284c7',
            height: '100%',
            borderRadius: '999px',
            width: `${importProgress.total > 0 ? Math.min(100, Math.round((importProgress.processed / importProgress.total) * 100)) : 45}%`,
            transition: 'width 0.4s cubic-bezier(0.25, 1, 0.5, 1)',
          }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
          <span>{importProgress.total > 0 ? `${Math.round((importProgress.processed / importProgress.total) * 100)}%` : 'Processing...'}</span>
          <span>{importProgress.processed} / {importProgress.total || '—'} rows</span>
        </div>
      </div>
    ) : (
      <div>
        <div style={{
          ...organisationImportStyles.step3IconCircle,
          backgroundColor: importProgress.status === 'failed' ? '#fef2f2' : '#f0fdf4',
          color: importProgress.status === 'failed' ? '#dc2626' : '#16a34a',
        }}>
          {importProgress.status === 'failed' ? <ShieldAlert size={48} /> : <CheckCircle2 size={48} />}
        </div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.5rem' }}>
          {importProgress.status === 'failed' ? 'Import Failed / Rolled Back' : 'Import Executed Successfully!'}
        </h2>
        <p style={{ fontSize: '0.9rem', color: '#64748b', margin: '0 0 2rem' }}>
          {importProgress.status === 'failed'
            ? 'The strict all-or-nothing policy rolled back this import due to validation errors.'
            : `Import completed. Processed ${parsedDataSummary.organisations.length} organisations, ${parsedDataSummary.contacts.length} contacts, and ${parsedDataSummary.addresses.length} addresses into the master database.`}
        </p>

        {importProgress.error_sheet_link && (
          <div style={{ marginBottom: '1.5rem' }}>
            <a
              href={importProgress.error_sheet_link}
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.65rem 1.25rem',
                borderRadius: '8px',
                backgroundColor: '#fef2f2',
                color: '#dc2626',
                fontWeight: 700,
                fontSize: '0.85rem',
                textDecoration: 'none',
                border: '1px solid #fecaca',
              }}
            >
              <Download size={16} />
              <span>Download Error Report Workbook</span>
            </a>
          </div>
        )}

        <button
          onClick={onGoBack}
          style={organisationImportStyles.btnPrimary}
        >
          Return to Organisations List
        </button>
      </div>
    )}
  </div>
);
