import React from 'react';
import { Upload, FileSpreadsheet, ShieldAlert, RefreshCw } from 'lucide-react';
import styles from './MaxxPurchaseOrderImport.module.css';

interface UploadStepProps {
  importFile: File | null;
  isImportValidating: boolean;
  importErrorMsg: string;
  isDragOver: boolean;
  setIsDragOver: (val: boolean) => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  handleFileChange: (file: File | null) => void;
  handleValidateImport: () => void;
}

export const MaxxPurchaseOrderImportUploadStepDesktop: React.FC<UploadStepProps> = ({
  importFile,
  isImportValidating,
  importErrorMsg,
  isDragOver,
  setIsDragOver,
  fileInputRef,
  handleFileChange,
  handleValidateImport,
}) => (
  <div className={styles.card} style={{ padding: '3rem 2rem', maxWidth: '680px', margin: '2rem auto', textAlign: 'center' }}>
    <div style={{ width: '56px', height: '56px', borderRadius: '14px', backgroundColor: '#f0f9ff', color: '#0284c7', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
      <FileSpreadsheet size={32} />
    </div>

    <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 0.5rem 0', color: '#0f172a' }}>
      Upload Maxx Purchase Orders Excel File
    </h2>
    <p style={{ fontSize: '0.875rem', color: '#64748b', margin: '0 0 2rem 0', lineHeight: 1.5 }}>
      Upload your MaxxERP purchase register export or completed <code>.xlsx</code> file containing Purchase Orders and Line Items.
      <br />
      Supports single-sheet register exports (with auto-grouped items) and multi-sheet templates.
    </p>

    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragOver(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          handleFileChange(e.dataTransfer.files[0]);
        }
      }}
      onClick={() => fileInputRef.current?.click()}
      style={{
        border: isDragOver ? '2px dashed #0284c7' : '2px dashed #cbd5e1',
        borderRadius: '12px',
        padding: '2.5rem 1.5rem',
        backgroundColor: isDragOver ? '#f0f9ff' : '#f8fafc',
        cursor: 'pointer',
        marginBottom: '2rem',
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx, .xls"
        style={{ display: 'none' }}
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFileChange(e.target.files[0]);
          }
        }}
      />

      <Upload size={36} color={isDragOver ? '#0284c7' : '#94a3b8'} style={{ marginBottom: '0.75rem' }} />
      {importFile ? (
        <div>
          <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0284c7' }}>{importFile.name}</p>
          <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: '#64748b' }}>
            {(importFile.size / 1024).toFixed(1)} KB — Click to change file
          </p>
        </div>
      ) : (
        <div>
          <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: 600, color: '#334155' }}>Click to select Excel file</p>
          <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.775rem', color: '#94a3b8' }}>
            Supports .xlsx and .xls formats up to 25MB
          </p>
        </div>
      )}
    </div>

    {importErrorMsg && (
      <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: '0.825rem', marginBottom: '1.5rem', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <ShieldAlert size={16} />
        <span>{importErrorMsg}</span>
      </div>
    )}

    <button
      type="button"
      disabled={!importFile || isImportValidating}
      onClick={handleValidateImport}
      className={styles.btnPrimary}
      style={{ width: '100%', padding: '0.85rem 1.5rem', backgroundColor: !importFile || isImportValidating ? '#94a3b8' : '#0284c7' }}
    >
      {isImportValidating ? (
        <>
          <RefreshCw size={18} style={{ animation: 'spin 1s linear infinite' }} />
          <span>Validating Template Data...</span>
        </>
      ) : (
        <span>Validate Template Data →</span>
      )}
    </button>
  </div>
);
