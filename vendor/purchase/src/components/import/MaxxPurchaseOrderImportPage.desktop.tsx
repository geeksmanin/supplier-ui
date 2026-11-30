import React from 'react';
import { 
  ShoppingBag, Upload, FileSpreadsheet, CheckCircle2, ShieldAlert, 
  Download, RefreshCw, ArrowLeft, X, FileText, Check, Clock, AlertTriangle
} from 'lucide-react';
import { DuplicatePOItem, ImportJobLog, PurchaseOrderImportErrorsTable, PurchaseOrderImportDuplicatesTable, PurchaseOrderImportPreviewTable, PurchaseOrderImportHistoryTable } from './MaxxPurchaseOrderImportTables';

export interface MaxxPurchaseOrderImportPageDesktopProps {
  onGoBack: () => void;
  onClose?: () => void;
  importFile: File | null;
  setImportFile: (file: File | null) => void;
  isImportValidating: boolean;
  importResponse: any | null;
  importErrorMsg: string;
  activeStep: 1 | 2 | 3;
  setActiveStep: (step: 1 | 2 | 3) => void;
  selectedSheetFilter: string;
  setSelectedSheetFilter: (sheet: string) => void;
  errorSearchQuery: string;
  setErrorSearchQuery: (query: string) => void;
  activeTab: 'errors' | 'duplicates' | 'preview' | 'history';
  setActiveTab: (tab: 'errors' | 'duplicates' | 'preview' | 'history') => void;
  parsedDataSummary: { orders: any[]; items: any[] };
  duplicateRecords: DuplicatePOItem[];
  filteredErrors: any[];
  historyJobs: ImportJobLog[];
  loadingHistory: boolean;
  onRefreshHistory: () => void;
  onDownloadErrorSheet?: (job: ImportJobLog) => void;
  importStrategy: 'PARTIAL' | 'ALL_OR_NOTHING';
  setImportStrategy: (s: 'PARTIAL' | 'ALL_OR_NOTHING') => void;
  importProgress: {
    processed: number;
    total: number;
    status: string;
    errors_count: number;
    error_sheet_link: string;
  };
  handleFileChange: (file: File | null) => void;
  handleValidateImport: () => void;
  handleCommitImport: () => void;
  handlePurgeAllInvalidRows: () => void;
  handleRemoveSingleInvalidRow: (err: any) => void;
  handleDeduplicateKeepFirst: () => void;
  handleRemoveSingleDuplicateRow: (dup: DuplicatePOItem) => void;
  handleDownloadSampleTemplate: () => void;
  handleDownloadErrorReport: () => void;
  handleDownloadCleanedExcel: () => void;
  handleDownloadInvalidRowsOnly: () => void;
  handleReset: () => void;
}
export type PurchaseOrderImportPageDesktopProps = MaxxPurchaseOrderImportPageDesktopProps;

export const MaxxPurchaseOrderImportPageDesktop: React.FC<MaxxPurchaseOrderImportPageDesktopProps> = ({
  onGoBack,
  onClose,
  importFile,
  setImportFile,
  isImportValidating,
  importResponse,
  importErrorMsg,
  activeStep,
  setActiveStep,
  selectedSheetFilter,
  setSelectedSheetFilter,
  errorSearchQuery,
  setErrorSearchQuery,
  activeTab,
  setActiveTab,
  parsedDataSummary,
  duplicateRecords,
  filteredErrors,
  historyJobs,
  loadingHistory,
  onRefreshHistory,
  onDownloadErrorSheet,
  importStrategy,
  setImportStrategy,
  importProgress,
  handleFileChange,
  handleValidateImport,
  handleCommitImport,
  handlePurgeAllInvalidRows,
  handleRemoveSingleInvalidRow,
  handleDeduplicateKeepFirst,
  handleRemoveSingleDuplicateRow,
  handleDownloadSampleTemplate,
  handleDownloadErrorReport,
  handleDownloadCleanedExcel,
  handleDownloadInvalidRowsOnly,
  handleReset,
}) => {
  const [isDragOver, setIsDragOver] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const errorsCount = importResponse?.errors ? importResponse.errors.length : 0;
  const duplicateCount = duplicateRecords ? duplicateRecords.length : 0;
  const totalOrders = parsedDataSummary.orders?.length || 0;
  const totalLines = parsedDataSummary.items?.length || 0;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
      backgroundColor: '#f8fafc',
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      color: '#0f172a',
      width: '100%',
      boxSizing: 'border-box',
    }}>
      {/* Top Header Bar */}
      <div style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        padding: '1rem 2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: '0 1px 3px 0 rgba(0,0,0,0.05)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            type="button"
            onClick={onGoBack}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem',
              backgroundColor: '#f1f5f9',
              border: '1px solid #cbd5e1',
              color: '#475569',
              padding: '0.5rem 0.9rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {onClose ? <X size={18} /> : <ArrowLeft size={18} />}
            <span>{onClose ? 'Close' : 'Back to Purchase Orders'}</span>
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              backgroundColor: '#e0f2fe',
              color: '#0284c7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <ShoppingBag size={24} />
            </div>
            <div>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>
                Bulk Import Maxx Purchase Orders
              </h1>
              <p style={{ fontSize: '0.8rem', color: '#64748b', margin: 0 }}>
                Relational MaxxERP / Excel spreadsheet validator with automated deduplication & master resolution
              </p>
            </div>
          </div>
        </div>

        {/* Header Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            type="button"
            onClick={() => setActiveTab(activeTab === 'history' ? 'errors' : 'history')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              backgroundColor: activeTab === 'history' ? '#0f172a' : '#ffffff',
              border: '1px solid #cbd5e1',
              color: activeTab === 'history' ? '#ffffff' : '#0f172a',
              padding: '0.55rem 1rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <Clock size={16} color={activeTab === 'history' ? '#ffffff' : '#0284c7'} />
            <span>Import History ({historyJobs ? historyJobs.length : 0})</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadSampleTemplate}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              backgroundColor: '#0284c7',
              border: 'none',
              color: '#ffffff',
              padding: '0.55rem 1rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(2,132,199,0.2)',
            }}
          >
            <Download size={16} />
            <span>Download Sample Excel</span>
          </button>

          {importFile && (
            <button
              type="button"
              onClick={handleReset}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                backgroundColor: '#ffffff',
                border: '1px solid #cbd5e1',
                color: '#64748b',
                padding: '0.55rem 1rem',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={16} />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Step Indicator Header Bar */}
      <div style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        padding: '1.25rem 2rem',
        display: 'flex',
        justifyContent: 'center',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          maxWidth: '800px',
          width: '100%',
          justifyContent: 'space-between',
        }}>
          {/* Step 1 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.85rem',
              fontWeight: 700,
              backgroundColor: activeStep >= 1 ? '#0284c7' : '#e2e8f0',
              color: activeStep >= 1 ? '#ffffff' : '#64748b',
            }}>
              1
            </div>
            <span style={{ fontSize: '0.9rem', fontWeight: activeStep === 1 ? 700 : 500, color: activeStep === 1 ? '#0f172a' : '#64748b' }}>
              1. Upload Excel File
            </span>
          </div>

          <div style={{ flex: 1, height: '2px', backgroundColor: activeStep >= 2 ? '#0284c7' : '#e2e8f0', margin: '0 1rem' }} />

          {/* Step 2 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.85rem',
              fontWeight: 700,
              backgroundColor: activeStep >= 2 ? '#0284c7' : '#e2e8f0',
              color: activeStep >= 2 ? '#ffffff' : '#64748b',
            }}>
              2
            </div>
            <span style={{ fontSize: '0.9rem', fontWeight: activeStep === 2 ? 700 : 500, color: activeStep === 2 ? '#0f172a' : '#64748b' }}>
              2. Validation & Deduplication
            </span>
          </div>

          <div style={{ flex: 1, height: '2px', backgroundColor: activeStep >= 3 ? '#0284c7' : '#e2e8f0', margin: '0 1rem' }} />

          {/* Step 3 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.85rem',
              fontWeight: 700,
              backgroundColor: activeStep >= 3 ? '#0284c7' : '#e2e8f0',
              color: activeStep >= 3 ? '#ffffff' : '#64748b',
            }}>
              3
            </div>
            <span style={{ fontSize: '0.9rem', fontWeight: activeStep === 3 ? 700 : 500, color: activeStep === 3 ? '#0f172a' : '#64748b' }}>
              3. Execution & Summary
            </span>
          </div>
        </div>
      </div>

      {/* Main Container Body */}
      <div style={{ flex: 1, padding: '2rem', maxWidth: '1400px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        {/* ========================================================= */}
        {/* STEP 1: UPLOAD FILE                                       */}
        {/* ========================================================= */}
        {activeStep === 1 && (
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            padding: '3rem 2rem',
            maxWidth: '680px',
            margin: '2rem auto',
            textAlign: 'center',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03)',
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              backgroundColor: '#f0f9ff',
              color: '#0284c7',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem',
            }}>
              <FileSpreadsheet size={32} />
            </div>

            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 0.5rem 0', color: '#0f172a' }}>
              Upload Maxx Purchase Orders Excel File
            </h2>
            <p style={{ fontSize: '0.875rem', color: '#64748b', margin: '0 0 2rem 0', lineHeight: 1.5 }}>
              Upload your MaxxERP purchase register export or completed <code>.xlsx</code> file containing Purchase Orders and Line Items.<br />
              Supports single-sheet register exports (with auto-grouped items) and multi-sheet templates.
            </p>

            {/* Drag & Drop Zone */}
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
                transition: 'all 0.2s',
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
                  <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0284c7' }}>
                    {importFile.name}
                  </p>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: '#64748b' }}>
                    {(importFile.size / 1024).toFixed(1)} KB — Click to change file
                  </p>
                </div>
              ) : (
                <div>
                  <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: 600, color: '#334155' }}>
                    Click to select Excel file
                  </p>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.775rem', color: '#94a3b8' }}>
                    Supports .xlsx and .xls formats up to 25MB
                  </p>
                </div>
              )}
            </div>

            {importErrorMsg && (
              <div style={{
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                fontSize: '0.825rem',
                marginBottom: '1.5rem',
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}>
                <ShieldAlert size={16} />
                <span>{importErrorMsg}</span>
              </div>
            )}

            <button
              type="button"
              disabled={!importFile || isImportValidating}
              onClick={handleValidateImport}
              style={{
                width: '100%',
                padding: '0.85rem 1.5rem',
                backgroundColor: !importFile || isImportValidating ? '#94a3b8' : '#0284c7',
                color: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                fontSize: '0.95rem',
                fontWeight: 700,
                cursor: !importFile || isImportValidating ? 'not-allowed' : 'pointer',
                boxShadow: !importFile || isImportValidating ? 'none' : '0 4px 6px -1px rgba(2,132,199,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
              }}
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
        )}

        {/* ========================================================= */}
        {/* STEP 2: VALIDATION & DEDUPLICATION RESULTS                */}
        {/* ========================================================= */}
        {activeStep === 2 && (
          <div>
            {/* Stat Cards */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '1rem',
              marginBottom: '1.5rem',
            }}>
              {/* Card 1: PO Count */}
              <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Purchase Orders</span>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', marginTop: '0.25rem' }}>
                  {totalOrders}
                </div>
                <span style={{ fontSize: '0.75rem', color: '#059669', fontWeight: 600 }}>Ready to import</span>
              </div>

              {/* Card 2: Line Items */}
              <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Line Items</span>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0284c7', marginTop: '0.25rem' }}>
                  {totalLines}
                </div>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Across all purchase orders</span>
              </div>

              {/* Card 3: Validation Errors */}
              <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Validation Errors</span>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: errorsCount > 0 ? '#dc2626' : '#16a34a', marginTop: '0.25rem' }}>
                  {errorsCount}
                </div>
                <span style={{ fontSize: '0.75rem', color: errorsCount > 0 ? '#dc2626' : '#16a34a', fontWeight: 600 }}>
                  {errorsCount > 0 ? 'Requires attention or purge' : 'Passed clean validation'}
                </span>
              </div>

              {/* Card 4: Duplicates */}
              <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Duplicates Found</span>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: duplicateCount > 0 ? '#d97706' : '#16a34a', marginTop: '0.25rem' }}>
                  {duplicateCount}
                </div>
                <span style={{ fontSize: '0.75rem', color: duplicateCount > 0 ? '#d97706' : '#16a34a', fontWeight: 600 }}>
                  {duplicateCount > 0 ? 'Duplicate PO numbers' : 'All identifiers unique'}
                </span>
              </div>
            </div>

            {/* Strategy & Commit Action Toolbar */}
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              padding: '1rem 1.5rem',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#334155' }}>Execution Strategy:</span>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: '#475569', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="strategy"
                    value="PARTIAL"
                    checked={importStrategy === 'PARTIAL'}
                    onChange={() => setImportStrategy('PARTIAL')}
                  />
                  <span><strong>Partial Import:</strong> Skip invalid rows and import all valid purchase orders</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: '#475569', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="strategy"
                    value="ALL_OR_NOTHING"
                    checked={importStrategy === 'ALL_OR_NOTHING'}
                    onChange={() => setImportStrategy('ALL_OR_NOTHING')}
                  />
                  <span><strong>Strict (All or Nothing):</strong> Abort batch if any validation error persists</span>
                </label>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  style={{
                    padding: '0.55rem 1.25rem',
                    backgroundColor: '#ffffff',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    color: '#475569',
                    cursor: 'pointer',
                  }}
                >
                  ← Change File
                </button>
                <button
                  type="button"
                  disabled={isImportValidating || (importStrategy === 'ALL_OR_NOTHING' && errorsCount > 0)}
                  onClick={handleCommitImport}
                  style={{
                    padding: '0.55rem 1.5rem',
                    backgroundColor: (importStrategy === 'ALL_OR_NOTHING' && errorsCount > 0) ? '#94a3b8' : '#059669',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    color: '#ffffff',
                    cursor: (importStrategy === 'ALL_OR_NOTHING' && errorsCount > 0) ? 'not-allowed' : 'pointer',
                    boxShadow: '0 2px 4px rgba(5,150,105,0.2)',
                  }}
                >
                  Import {totalOrders} Purchase Orders Now →
                </button>
              </div>
            </div>

            {/* Results Tab Table Box */}
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              overflow: 'hidden',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            }}>
              {/* Tab Navigation */}
              <div style={{
                display: 'flex',
                borderBottom: '1px solid #e2e8f0',
                backgroundColor: '#f8fafc',
                padding: '0 1rem',
              }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('errors')}
                  style={{
                    padding: '0.85rem 1.25rem',
                    border: 'none',
                    borderBottom: activeTab === 'errors' ? '3px solid #dc2626' : '3px solid transparent',
                    backgroundColor: 'transparent',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    color: activeTab === 'errors' ? '#dc2626' : '#64748b',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <ShieldAlert size={16} />
                  <span>Validation Errors ({errorsCount})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('duplicates')}
                  style={{
                    padding: '0.85rem 1.25rem',
                    border: 'none',
                    borderBottom: activeTab === 'duplicates' ? '3px solid #d97706' : '3px solid transparent',
                    backgroundColor: 'transparent',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    color: activeTab === 'duplicates' ? '#d97706' : '#64748b',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <AlertTriangle size={16} />
                  <span>Duplicates ({duplicateCount})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('preview')}
                  style={{
                    padding: '0.85rem 1.25rem',
                    border: 'none',
                    borderBottom: activeTab === 'preview' ? '3px solid #0284c7' : '3px solid transparent',
                    backgroundColor: 'transparent',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    color: activeTab === 'preview' ? '#0284c7' : '#64748b',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <FileText size={16} />
                  <span>Data Preview ({totalOrders} orders / {totalLines} items)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('history')}
                  style={{
                    padding: '0.85rem 1.25rem',
                    border: 'none',
                    borderBottom: activeTab === 'history' ? '3px solid #0f172a' : '3px solid transparent',
                    backgroundColor: 'transparent',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    color: activeTab === 'history' ? '#0f172a' : '#64748b',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <Clock size={16} />
                  <span>Import History ({historyJobs?.length || 0})</span>
                </button>
              </div>

              {/* Tab Contents */}
              <div>
                {activeTab === 'errors' && (
                  <PurchaseOrderImportErrorsTable
                    errors={importResponse?.errors || []}
                    filteredErrors={filteredErrors}
                    selectedSheetFilter={selectedSheetFilter}
                    setSelectedSheetFilter={setSelectedSheetFilter}
                    errorSearchQuery={errorSearchQuery}
                    setErrorSearchQuery={setErrorSearchQuery}
                    isImportValidating={isImportValidating}
                    onPurgeAllInvalidRows={handlePurgeAllInvalidRows}
                    onRemoveSingleInvalidRow={handleRemoveSingleInvalidRow}
                    onDownloadErrorReport={handleDownloadErrorReport}
                    onDownloadInvalidRowsOnly={handleDownloadInvalidRowsOnly}
                  />
                )}

                {activeTab === 'duplicates' && (
                  <PurchaseOrderImportDuplicatesTable
                    duplicates={duplicateRecords}
                    onDeduplicateKeepFirst={handleDeduplicateKeepFirst}
                    onRemoveSingleDuplicateRow={handleRemoveSingleDuplicateRow}
                  />
                )}

                {activeTab === 'preview' && (
                  <PurchaseOrderImportPreviewTable
                    parsedDataSummary={parsedDataSummary}
                  />
                )}

                {activeTab === 'history' && (
                  <PurchaseOrderImportHistoryTable
                    historyJobs={historyJobs}
                    loadingHistory={loadingHistory}
                    onRefreshHistory={onRefreshHistory}
                    onDownloadErrorSheet={onDownloadErrorSheet}
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 3: EXECUTION PROGRESS & SUMMARY                      */}
        {/* ========================================================= */}
        {activeStep === 3 && (
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            padding: '3rem 2rem',
            maxWidth: '680px',
            margin: '2rem auto',
            textAlign: 'center',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
          }}>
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
                  <div style={{
                    width: `${importProgress.total > 0 ? Math.min(100, Math.round((importProgress.processed / importProgress.total) * 100)) : 10}%`,
                    height: '100%',
                    backgroundColor: '#0284c7',
                    transition: 'width 0.3s ease',
                  }} />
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
                  <button
                    type="button"
                    onClick={onGoBack}
                    style={{
                      padding: '0.65rem 1.5rem',
                      backgroundColor: '#0284c7',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '0.9rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    View Purchase Orders →
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    style={{
                      padding: '0.65rem 1.5rem',
                      backgroundColor: '#ffffff',
                      color: '#475569',
                      border: '1px solid #cbd5e1',
                      borderRadius: '8px',
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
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
                      style={{
                        padding: '0.65rem 1.25rem',
                        backgroundColor: '#dc2626',
                        color: '#ffffff',
                        borderRadius: '8px',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                      }}
                    >
                      <Download size={14} /> Download Error Spreadsheet
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={onGoBack}
                    style={{
                      padding: '0.65rem 1.25rem',
                      backgroundColor: '#ffffff',
                      color: '#475569',
                      border: '1px solid #cbd5e1',
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Back to Purchase Orders
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const PurchaseOrderImportPageDesktop = MaxxPurchaseOrderImportPageDesktop;
