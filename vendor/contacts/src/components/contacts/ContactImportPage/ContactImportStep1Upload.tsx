import React from 'react';
import {
  Upload, FileSpreadsheet, CheckCircle2, RefreshCw, AlertTriangle
} from 'lucide-react';
import { contactImportStyles } from './ContactImport.styles';

export interface ContactImportStep1UploadProps {
  importStrategy: 'PARTIAL' | 'ALL_OR_NOTHING';
  setImportStrategy: (s: 'PARTIAL' | 'ALL_OR_NOTHING') => void;
  importFile: File | null;
  isImportValidating: boolean;
  importErrorMsg: string | null;
  handleFileChange: (file: File) => void;
  handleValidateImport: () => void;
}

export const ContactImportStep1Upload: React.FC<ContactImportStep1UploadProps> = ({
  importStrategy,
  setImportStrategy,
  importFile,
  isImportValidating,
  importErrorMsg,
  handleFileChange,
  handleValidateImport,
}) => {
  const [isDragOver, setIsDragOver] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  return (
    <div style={contactImportStyles.step1Container}>
      {/* Strategy Selection Card */}
      <div style={contactImportStyles.card}>
        <div style={contactImportStyles.strategySelectTitle}>
          Select Staging Execution Strategy:
        </div>
        <div style={contactImportStyles.strategyGrid}>
          <div
            onClick={() => setImportStrategy('PARTIAL')}
            style={importStrategy === 'PARTIAL' ? contactImportStyles.strategyCardActive : contactImportStyles.strategyCard}
          >
            <div style={contactImportStyles.strategyHeader}>
              <span style={contactImportStyles.strategyTitle}>
                PARTIAL (Recommended)
              </span>
              {importStrategy === 'PARTIAL' && <CheckCircle2 size={16} style={contactImportStyles.iconPrimary} />}
            </div>
            <p style={contactImportStyles.strategyDesc}>
              Ingests all valid records into the database. Any rows failing validation are quarantined into an exportable Error Excel report without blocking good rows.
            </p>
          </div>

          <div
            onClick={() => setImportStrategy('ALL_OR_NOTHING')}
            style={importStrategy === 'ALL_OR_NOTHING' ? contactImportStyles.strategyCardActive : contactImportStyles.strategyCard}
          >
            <div style={contactImportStyles.strategyHeader}>
              <span style={contactImportStyles.strategyTitle}>
                ALL OR NOTHING (Atomic Rollback)
              </span>
              {importStrategy === 'ALL_OR_NOTHING' && <CheckCircle2 size={16} style={contactImportStyles.iconPrimary} />}
            </div>
            <p style={contactImportStyles.strategyDesc}>
              Strict transaction mode. If even a single row in Organisations, Contacts, or Addresses fails validation, the entire dataset is rolled back.
            </p>
          </div>
        </div>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragOver(false);
          if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileChange(e.dataTransfer.files[0]);
          }
        }}
        style={isDragOver ? contactImportStyles.dropzoneAreaActive : contactImportStyles.dropzoneArea}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          style={{ display: 'none' }}
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileChange(e.target.files[0]);
            }
          }}
        />

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            ...contactImportStyles.dropzoneIconBox,
            backgroundColor: importFile ? '#dcfce7' : '#e0f2fe',
            color: importFile ? '#16a34a' : '#0284c7',
          }}>
            {importFile ? <FileSpreadsheet size={28} /> : <Upload size={28} />}
          </div>

          {importFile ? (
            <div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
                {importFile.name}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#16a34a', fontWeight: 600, marginTop: '0.2rem' }}>
                {(importFile.size / 1024).toFixed(1)} KB • Ready for Staging Validation
              </div>
              <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'inline-block', marginTop: '0.4rem' }}>
                Click to choose another file
              </span>
            </div>
          ) : (
            <div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
                Drag & Drop your Contact / Organisation Excel file here
              </div>
              <div style={{ fontSize: '0.825rem', color: '#64748b', marginTop: '0.3rem' }}>
                Supports multi-sheet workbooks (.xlsx, .xls) containing <code style={contactImportStyles.codeBlue}>Organisations</code>, <code style={contactImportStyles.codeBlue}>Contacts</code>, and <code style={contactImportStyles.codeBlue}>Addresses</code> tabs.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Error Message */}
      {importErrorMsg && (
        <div style={contactImportStyles.errorMessageBanner}>
          <AlertTriangle size={16} style={{ flexShrink: 0 }} />
          <span>{importErrorMsg}</span>
        </div>
      )}

      {/* Action Trigger */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
        <button
          type="button"
          onClick={handleValidateImport}
          disabled={!importFile || isImportValidating}
          style={{
            ...contactImportStyles.validateActionBtn,
            backgroundColor: !importFile || isImportValidating ? '#94a3b8' : '#0284c7',
            cursor: !importFile || isImportValidating ? 'not-allowed' : 'pointer',
          }}
        >
          {isImportValidating ? (
            <>
              <RefreshCw size={16} className="animate-spin" />
              <span>Parsing & Validating Staged Sheets...</span>
            </>
          ) : (
            <>
              <FileSpreadsheet size={16} />
              <span>Inspect & Validate Staging Dataset</span>
            </>
          )}
        </button>
      </div>

      {/* Schema Guide Card */}
      <div style={{ ...contactImportStyles.card, marginTop: '2rem' }}>
        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#334155', marginBottom: '0.5rem' }}>
          Multi-Sheet Ingestion Specifications:
        </div>
        <div style={contactImportStyles.specGrid}>
          <div style={contactImportStyles.specBoxPrimary}>
            <div style={{ fontWeight: 700, color: '#0369a1', marginBottom: '0.25rem' }}>1. Contacts Sheet (Primary)</div>
            <div style={{ color: '#475569' }}>Primary people/records. Key: <code>Code</code>. Mandatory: <code>DisplayName</code> (or First Name/Phone). Organisations are <strong>strictly optional</strong>.</div>
          </div>
          <div style={contactImportStyles.specBoxSecondary}>
            <div style={{ fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>2. Organisations Sheet (Optional)</div>
            <div style={{ color: '#64748b' }}>Optional company entities. Key: <code>Code</code>. Supported: <code>Name</code>, <code>GST</code>, <code>PAN</code>, <code>TaxNumber</code>, <code>PriceLevel</code>.</div>
          </div>
          <div style={contactImportStyles.specBoxSecondary}>
            <div style={{ fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>3. Addresses Sheet (Optional)</div>
            <div style={{ color: '#64748b' }}>Linked addresses. Foreign key: <code>ParentCode</code>. Supported: <code>AddressLine1</code>, <code>City</code>, <code>State</code>, <code>PostalCode</code>.</div>
          </div>
        </div>
      </div>
    </div>
  );
};
