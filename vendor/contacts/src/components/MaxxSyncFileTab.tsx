import React from 'react';
import { UploadIcon, SpinnerIcon } from '@geeksman/core-ui';
import { maxxStyles } from './MaxxSyncButton.styles';

export interface MaxxSyncFileTabProps {
  fileInputRef: React.RefObject<HTMLInputElement>;
  selectedFile: File | null;
  setSelectedFile: (f: File | null) => void;
  isDragging: boolean;
  setIsDragging: (v: boolean) => void;
  isUploading: boolean;
  importResult: { total: number; created: number; updated: number; failed: number; errors?: string[] } | null;
  setImportResult: (r: any) => void;
  importError: string | null;
  handleFileSelect: (files: FileList | null) => void;
  handleUploadFile: () => void;
  formatFileSize: (bytes: number) => string;
  onClose: () => void;
}

export const MaxxSyncFileTab: React.FC<MaxxSyncFileTabProps> = ({
  fileInputRef,
  selectedFile,
  setSelectedFile,
  isDragging,
  setIsDragging,
  isUploading,
  importResult,
  setImportResult,
  importError,
  handleFileSelect,
  handleUploadFile,
  formatFileSize,
  onClose,
}) => (
  <div style={maxxStyles.fileTabBody}>
    <input
      ref={fileInputRef}
      type="file"
      accept=".gz,.jsonl,.json,.jsonl.gz,.json.gz"
      style={{ display: 'none' }}
      onChange={(e) => handleFileSelect(e.target.files)}
    />

    <div
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFileSelect(e.dataTransfer.files); }}
      onClick={() => { if (!isUploading) fileInputRef.current?.click(); }}
      style={maxxStyles.dropArea(isDragging, isUploading)}
    >
      <div style={maxxStyles.dropIconCircle}>
        <UploadIcon size={24} />
      </div>
      <div>
        <div style={maxxStyles.dropTitle}>
          {selectedFile ? 'Change Selected File' : 'Click to browse or drag & drop file here'}
        </div>
        <div style={maxxStyles.dropSubtitle}>
          Supports <strong>.jsonl.gz</strong>, <strong>.json.gz</strong>, <strong>.jsonl</strong>, <strong>.json</strong>
        </div>
      </div>
    </div>

    {selectedFile && (
      <div style={maxxStyles.selectedFileRow}>
        <div style={maxxStyles.selectedFileLeft}>
          <span style={{ fontSize: '1.25rem' }}>📦</span>
          <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <span style={maxxStyles.selectedFileName}>{selectedFile.name}</span>
            <span style={maxxStyles.selectedFileSize}>{formatFileSize(selectedFile.size)}</span>
          </div>
        </div>
        {!isUploading && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedFile(null);
              setImportResult(null);
              if (fileInputRef.current) fileInputRef.current.value = '';
            }}
            style={maxxStyles.removeFileBtn}
          >
            Remove
          </button>
        )}
      </div>
    )}

    <div style={maxxStyles.infoBanner}>
      <span style={{ fontSize: '0.9rem' }}>💡</span>
      <span>
        <strong>Code Parity:</strong> Organisation Code is strictly assigned as <strong>MaxxAccountID</strong> to ensure seamless continuity across direct syncs, UI edits, and integrations.
      </span>
    </div>

    {isUploading && (
      <div style={maxxStyles.uploadingBanner}>
        <SpinnerIcon size={18} />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#1e293b' }}>
            Processing and importing MaxxERP accounts
          </span>
          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
            Decompressing and saving organisations, addresses, and contacts.
          </span>
        </div>
      </div>
    )}

    {importResult && (
      <div style={maxxStyles.resultsContainer}>
        <div style={maxxStyles.resultsHeader}>
          <span style={maxxStyles.resultsTitle}>✓ Import Complete</span>
          <span style={maxxStyles.resultsCount}>Processed {importResult.total} records</span>
        </div>

        <div style={maxxStyles.statsGrid}>
          <div style={maxxStyles.statCardTotal}>
            <div style={maxxStyles.statLabel}>TOTAL</div>
            <div style={maxxStyles.statValue}>{importResult.total}</div>
          </div>
          <div style={maxxStyles.statCardCreated}>
            <div style={maxxStyles.statLabelCreated}>CREATED</div>
            <div style={maxxStyles.statValueCreated}>{importResult.created}</div>
          </div>
          <div style={maxxStyles.statCardUpdated}>
            <div style={maxxStyles.statLabelUpdated}>UPDATED</div>
            <div style={maxxStyles.statValueUpdated}>{importResult.updated}</div>
          </div>
          <div style={maxxStyles.statCardFailed(importResult.failed > 0)}>
            <div style={maxxStyles.statLabelFailed(importResult.failed > 0)}>FAILED</div>
            <div style={maxxStyles.statValueFailed(importResult.failed > 0)}>{importResult.failed}</div>
          </div>
        </div>

        {importResult.errors && importResult.errors.length > 0 && (
          <div style={maxxStyles.errorsBox}>
            <div style={{ fontWeight: 600, marginBottom: '2px' }}>Error Details:</div>
            {importResult.errors.map((err, idx) => (
              <div key={idx}>• {err}</div>
            ))}
          </div>
        )}
      </div>
    )}

    {importError && <div style={maxxStyles.errorAlert}>⚠️ {importError}</div>}

    <div style={maxxStyles.footerRow}>
      <button type="button" onClick={onClose} disabled={isUploading} style={maxxStyles.cancelBtn(isUploading)}>
        {importResult ? 'Close' : 'Cancel'}
      </button>
      <button
        type="button"
        onClick={handleUploadFile}
        disabled={!selectedFile || isUploading}
        style={maxxStyles.startUploadBtn(!selectedFile || isUploading)}
      >
        {isUploading ? <SpinnerIcon size={14} /> : 'Start Import'}
      </button>
    </div>
  </div>
);
