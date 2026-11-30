import React from 'react';
import { 
  ShoppingBag, Upload, FileSpreadsheet, CheckCircle2, ShieldAlert, 
  Download, RefreshCw, ArrowLeft, X, FileText, Check, Clock, AlertTriangle, Trash2
} from 'lucide-react';
import { MaxxPurchaseOrderImportPageDesktopProps } from './MaxxPurchaseOrderImportPage.desktop';
import { PurchaseOrderImportHistoryTable } from './MaxxPurchaseOrderImportTables';

export const MaxxPurchaseOrderImportPageMobile: React.FC<MaxxPurchaseOrderImportPageDesktopProps> = ({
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
      paddingBottom: '90px',
    }}>
      {/* Mobile Top Navigation */}
      <div style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        padding: '0.9rem 1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <button
            type="button"
            onClick={onGoBack}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              backgroundColor: '#f1f5f9',
              border: 'none',
              color: '#475569',
              cursor: 'pointer',
            }}
          >
            {onClose ? <X size={18} /> : <ArrowLeft size={18} />}
          </button>
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
              Import Maxx Purchase Orders
            </h2>
            <p style={{ fontSize: '0.725rem', color: '#64748b', margin: 0 }}>
              Step {activeStep} of 3
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadSampleTemplate}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.25rem',
            padding: '0.4rem 0.6rem',
            backgroundColor: '#0284c7',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            fontSize: '0.75rem',
            fontWeight: 600,
          }}
        >
          <Download size={13} /> Sample
        </button>
      </div>

      {/* Content */}
      <div style={{ padding: '1rem', flex: 1 }}>
        {activeStep === 1 && (
          <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.5rem 1rem', textAlign: 'center' }}>
            <FileSpreadsheet size={40} color="#0284c7" style={{ marginBottom: '0.75rem' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 0.5rem 0' }}>Upload Purchase Orders File</h3>
            <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0 0 1.25rem 0' }}>
              Supports .xlsx/.xls containing orders and line items.
            </p>

            <div
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: '2px dashed #cbd5e1',
                borderRadius: '8px',
                padding: '2rem 1rem',
                backgroundColor: '#f8fafc',
                cursor: 'pointer',
                marginBottom: '1.25rem',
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
              <Upload size={28} color="#94a3b8" style={{ marginBottom: '0.5rem' }} />
              {importFile ? (
                <div>
                  <p style={{ margin: 0, fontWeight: 700, color: '#0284c7', fontSize: '0.85rem' }}>{importFile.name}</p>
                  <p style={{ margin: '0.2rem 0 0 0', color: '#64748b', fontSize: '0.75rem' }}>{(importFile.size / 1024).toFixed(1)} KB</p>
                </div>
              ) : (
                <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>Tap to select Excel file</p>
              )}
            </div>

            {importErrorMsg && (
              <div style={{ padding: '0.6rem', borderRadius: '6px', backgroundColor: '#fef2f2', color: '#b91c1c', fontSize: '0.75rem', marginBottom: '1rem' }}>
                {importErrorMsg}
              </div>
            )}

            <button
              type="button"
              disabled={!importFile || isImportValidating}
              onClick={handleValidateImport}
              style={{
                width: '100%',
                padding: '0.75rem',
                backgroundColor: !importFile || isImportValidating ? '#94a3b8' : '#0284c7',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '0.9rem',
                fontWeight: 700,
                cursor: !importFile || isImportValidating ? 'not-allowed' : 'pointer',
              }}
            >
              {isImportValidating ? 'Validating...' : 'Validate Template Data →'}
            </button>
          </div>
        )}

        {activeStep === 2 && (
          <div>
            {/* Quick stats grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginBottom: '1rem' }}>
              <div style={{ backgroundColor: '#ffffff', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 600 }}>PURCHASE ORDERS</span>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>{totalOrders}</div>
              </div>
              <div style={{ backgroundColor: '#ffffff', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 600 }}>LINE ITEMS</span>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0284c7' }}>{totalLines}</div>
              </div>
              <div style={{ backgroundColor: '#ffffff', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 600 }}>ERRORS</span>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: errorsCount > 0 ? '#dc2626' : '#16a34a' }}>{errorsCount}</div>
              </div>
              <div style={{ backgroundColor: '#ffffff', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 600 }}>DUPLICATES</span>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: duplicateCount > 0 ? '#d97706' : '#16a34a' }}>{duplicateCount}</div>
              </div>
            </div>

            {/* Error rows summary */}
            {errorsCount > 0 ? (
              <div style={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1rem', marginBottom: '1rem' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.85rem', color: '#dc2626', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <ShieldAlert size={15} /> {errorsCount} Validation Blocker(s)
                </h4>
                <div style={{ maxHeight: '200px', overflowY: 'auto', fontSize: '0.75rem' }}>
                  {filteredErrors.slice(0, 10).map((err, idx) => (
                    <div key={idx} style={{ padding: '0.4rem 0', borderBottom: '1px solid #f1f5f9' }}>
                      <strong>Row {err.row_index || err.row_num || 2}</strong>: {err.message}
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handlePurgeAllInvalidRows}
                  style={{
                    width: '100%',
                    marginTop: '0.75rem',
                    padding: '0.5rem',
                    backgroundColor: '#fff1f2',
                    border: '1px solid #fecdd3',
                    borderRadius: '6px',
                    color: '#e11d48',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                  }}
                >
                  Purge Invalid Rows & Proceed
                </button>
              </div>
            ) : (
              <div style={{ backgroundColor: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0', padding: '1rem', textAlign: 'center', color: '#16a34a', marginBottom: '1rem' }}>
                <CheckCircle2 size={24} style={{ margin: '0 auto 0.25rem auto' }} />
                <p style={{ margin: 0, fontSize: '0.825rem', fontWeight: 700 }}>All records passed validation!</p>
              </div>
            )}
          </div>
        )}

        {activeStep === 3 && (
          <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '2rem 1rem', textAlign: 'center' }}>
            {importProgress.status === 'processing' || importProgress.status === 'idle' ? (
              <div>
                <RefreshCw size={36} color="#0284c7" style={{ animation: 'spin 1s linear infinite', margin: '0 auto 0.75rem auto' }} />
                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>Importing Purchase Orders...</h4>
                <p style={{ margin: 0, fontSize: '0.775rem', color: '#64748b' }}>
                  Processed {importProgress.processed} of {importProgress.total || totalOrders} rows
                </p>
              </div>
            ) : (
              <div>
                <CheckCircle2 size={40} color="#16a34a" style={{ margin: '0 auto 0.5rem auto' }} />
                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#16a34a' }}>Import Completed</h4>
                <button
                  type="button"
                  onClick={onGoBack}
                  style={{
                    marginTop: '1rem',
                    width: '100%',
                    padding: '0.7rem',
                    backgroundColor: '#0284c7',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                  }}
                >
                  View Purchase Orders
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sticky Bottom Action Bar for Step 2 */}
      {activeStep === 2 && (
        <div style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: '#ffffff',
          borderTop: '1px solid #e2e8f0',
          padding: '0.75rem 1rem',
          display: 'flex',
          gap: '0.5rem',
          zIndex: 100,
        }}>
          <button
            type="button"
            onClick={() => setActiveStep(1)}
            style={{
              flex: 1,
              padding: '0.7rem',
              backgroundColor: '#f1f5f9',
              color: '#475569',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '0.85rem',
            }}
          >
            ← Back
          </button>
          <button
            type="button"
            onClick={handleCommitImport}
            disabled={isImportValidating || (importStrategy === 'ALL_OR_NOTHING' && errorsCount > 0)}
            style={{
              flex: 2,
              padding: '0.7rem',
              backgroundColor: (importStrategy === 'ALL_OR_NOTHING' && errorsCount > 0) ? '#94a3b8' : '#059669',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '0.85rem',
            }}
          >
            Import {totalOrders} POs →
          </button>
        </div>
      )}
    </div>
  );
};

export const PurchaseOrderImportPageMobile = MaxxPurchaseOrderImportPageMobile;
