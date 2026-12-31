import React from 'react';
import { Upload, FileSpreadsheet, CheckCircle2, ShieldAlert, Download, RefreshCw, ArrowLeft, X } from 'lucide-react';
import type { MaxxPurchaseOrderImportPageDesktopProps } from './MaxxPurchaseOrderImport.types';
import styles from './MaxxPurchaseOrderImport.module.css';

export const MaxxPurchaseOrderImportPageMobile: React.FC<MaxxPurchaseOrderImportPageDesktopProps> = ({
  onGoBack,
  onClose,
  importFile,
  isImportValidating,
  importResponse,
  importErrorMsg,
  activeStep,
  setActiveStep,
  parsedDataSummary,
  duplicateRecords,
  filteredErrors,
  importStrategy,
  importProgress,
  handleFileChange,
  handleValidateImport,
  handleCommitImport,
  handlePurgeAllInvalidRows,
  handleDownloadSampleTemplate,
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const errorsCount = importResponse?.errors ? importResponse.errors.length : 0;
  const duplicateCount = duplicateRecords ? duplicateRecords.length : 0;
  const totalOrders = parsedDataSummary.orders?.length || 0;
  const totalLines = parsedDataSummary.items?.length || 0;

  return (
    <div className={styles.pageContainer} style={{ paddingBottom: '90px' }}>
      <div className={styles.mobileHeader}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <button type="button" onClick={onGoBack} className={styles.btnSecondary} style={{ padding: '0.45rem' }}>
            {onClose ? <X size={18} /> : <ArrowLeft size={18} />}
          </button>
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
              Import Maxx Purchase Orders
            </h2>
            <p style={{ fontSize: '0.725rem', color: '#64748b', margin: 0 }}>Step {activeStep} of 3</p>
          </div>
        </div>

        <button type="button" onClick={handleDownloadSampleTemplate} className={styles.btnPrimary} style={{ padding: '0.4rem 0.6rem', fontSize: '0.75rem' }}>
          <Download size={13} /> Sample
        </button>
      </div>

      <div style={{ padding: '1rem', flex: 1 }}>
        {activeStep === 1 && (
          <div className={styles.mobileCard} style={{ padding: '1.5rem 1rem', textAlign: 'center' }}>
            <FileSpreadsheet size={40} color="#0284c7" style={{ marginBottom: '0.75rem' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 0.5rem 0' }}>Upload Purchase Orders File</h3>
            <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0 0 1.25rem 0' }}>
              Supports .xlsx/.xls containing orders and line items.
            </p>

            <div onClick={() => fileInputRef.current?.click()} className={styles.mobileDropzone}>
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
              className={styles.btnPrimary}
              style={{ width: '100%', padding: '0.75rem', backgroundColor: !importFile || isImportValidating ? '#94a3b8' : '#0284c7' }}
            >
              {isImportValidating ? 'Validating...' : 'Validate Template Data →'}
            </button>
          </div>
        )}

        {activeStep === 2 && (
          <div>
            <div className={styles.mobileStatsGrid}>
              <div className={styles.mobileCard}>
                <span className={styles.mobileStatLabel}>PURCHASE ORDERS</span>
                <div className={styles.mobileStatValue} style={{ color: '#0f172a' }}>{totalOrders}</div>
              </div>
              <div className={styles.mobileCard}>
                <span className={styles.mobileStatLabel}>LINE ITEMS</span>
                <div className={styles.mobileStatValue} style={{ color: '#0284c7' }}>{totalLines}</div>
              </div>
              <div className={styles.mobileCard}>
                <span className={styles.mobileStatLabel}>ERRORS</span>
                <div className={styles.mobileStatValue} style={{ color: errorsCount > 0 ? '#dc2626' : '#16a34a' }}>{errorsCount}</div>
              </div>
              <div className={styles.mobileCard}>
                <span className={styles.mobileStatLabel}>DUPLICATES</span>
                <div className={styles.mobileStatValue} style={{ color: duplicateCount > 0 ? '#d97706' : '#16a34a' }}>{duplicateCount}</div>
              </div>
            </div>

            {errorsCount > 0 ? (
              <div className={styles.mobileCard} style={{ marginBottom: '1rem' }}>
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
                <button type="button" onClick={handlePurgeAllInvalidRows} className={styles.btnDangerOutline} style={{ width: '100%', marginTop: '0.75rem', justifyContent: 'center' }}>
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
          <div className={styles.mobileCard} style={{ padding: '2rem 1rem', textAlign: 'center' }}>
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
                <button type="button" onClick={onGoBack} className={styles.btnPrimary} style={{ marginTop: '1rem', width: '100%' }}>
                  View Purchase Orders
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {activeStep === 2 && (
        <div className={styles.mobileStickyFooter}>
          <button type="button" onClick={() => setActiveStep(1)} className={styles.btnSecondary} style={{ flex: 1 }}>
            ← Back
          </button>
          <button
            type="button"
            onClick={handleCommitImport}
            disabled={isImportValidating || (importStrategy === 'ALL_OR_NOTHING' && errorsCount > 0)}
            className={styles.btnPrimary}
            style={{ flex: 2, backgroundColor: importStrategy === 'ALL_OR_NOTHING' && errorsCount > 0 ? '#94a3b8' : '#059669' }}
          >
            Import {totalOrders} POs →
          </button>
        </div>
      )}
    </div>
  );
};

export const PurchaseOrderImportPageMobile = MaxxPurchaseOrderImportPageMobile;
