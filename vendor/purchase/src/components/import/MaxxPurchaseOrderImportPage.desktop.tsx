import React from 'react';
import { ShoppingBag, Download, RefreshCw, ArrowLeft, X, Clock } from 'lucide-react';
import type { MaxxPurchaseOrderImportPageDesktopProps } from './MaxxPurchaseOrderImport.types';
import { MaxxPurchaseOrderImportUploadStepDesktop } from './MaxxPurchaseOrderImportUploadStep.desktop';
import { MaxxPurchaseOrderImportReviewStepDesktop } from './MaxxPurchaseOrderImportReviewStep.desktop';
import { MaxxPurchaseOrderImportCommitStepDesktop } from './MaxxPurchaseOrderImportCommitStep.desktop';
import styles from './MaxxPurchaseOrderImport.module.css';

export type { MaxxPurchaseOrderImportPageDesktopProps, PurchaseOrderImportPageDesktopProps } from './MaxxPurchaseOrderImport.types';

export const MaxxPurchaseOrderImportPageDesktop: React.FC<MaxxPurchaseOrderImportPageDesktopProps> = (props) => {
  const {
    onGoBack,
    onClose,
    importFile,
    isImportValidating,
    importResponse,
    importErrorMsg,
    activeStep,
    activeTab,
    setActiveTab,
    parsedDataSummary,
    duplicateRecords,
    historyJobs,
    importProgress,
    handleFileChange,
    handleValidateImport,
    handleDownloadSampleTemplate,
    handleReset,
  } = props;

  const [isDragOver, setIsDragOver] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const errorsCount = importResponse?.errors ? importResponse.errors.length : 0;
  const duplicateCount = duplicateRecords ? duplicateRecords.length : 0;
  const totalOrders = parsedDataSummary.orders?.length || 0;
  const totalLines = parsedDataSummary.items?.length || 0;

  return (
    <div className={styles.pageContainer}>
      <div className={styles.desktopHeader}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button type="button" onClick={onGoBack} className={styles.btnSecondary}>
            {onClose ? <X size={18} /> : <ArrowLeft size={18} />}
            <span>{onClose ? 'Close' : 'Back to Purchase Orders'}</span>
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShoppingBag size={24} />
            </div>
            <div>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                Bulk Import Maxx Purchase Orders
              </h1>
              <p style={{ fontSize: '0.8rem', color: '#64748b', margin: 0 }}>
                Relational MaxxERP / Excel spreadsheet validator with automated deduplication & master resolution
              </p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            type="button"
            onClick={() => setActiveTab(activeTab === 'history' ? 'errors' : 'history')}
            className={styles.btnSecondary}
            style={{ backgroundColor: activeTab === 'history' ? '#0f172a' : '#ffffff', color: activeTab === 'history' ? '#ffffff' : '#0f172a' }}
          >
            <Clock size={16} color={activeTab === 'history' ? '#ffffff' : '#0284c7'} />
            <span>Import History ({historyJobs ? historyJobs.length : 0})</span>
          </button>

          <button type="button" onClick={handleDownloadSampleTemplate} className={styles.btnPrimary}>
            <Download size={16} />
            <span>Download Sample Excel</span>
          </button>

          {importFile && (
            <button type="button" onClick={handleReset} className={styles.btnSecondary}>
              <RefreshCw size={16} />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <div style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0', padding: '1.25rem 2rem', display: 'flex', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', maxWidth: '800px', width: '100%', justifyContent: 'space-between' }}>
          {[
            { num: 1, label: '1. Upload Excel File' },
            { num: 2, label: '2. Validation & Deduplication' },
            { num: 3, label: '3. Execution & Summary' },
          ].map((step, i) => (
            <React.Fragment key={step.num}>
              {i > 0 && (
                <div style={{ flex: 1, height: '2px', backgroundColor: activeStep >= step.num ? '#0284c7' : '#e2e8f0', margin: '0 1rem' }} />
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    backgroundColor: activeStep >= step.num ? '#0284c7' : '#e2e8f0',
                    color: activeStep >= step.num ? '#ffffff' : '#64748b',
                  }}
                >
                  {step.num}
                </div>
                <span style={{ fontSize: '0.9rem', fontWeight: activeStep === step.num ? 700 : 500, color: activeStep === step.num ? '#0f172a' : '#64748b' }}>
                  {step.label}
                </span>
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, padding: '2rem', maxWidth: '1400px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        {activeStep === 1 && (
          <MaxxPurchaseOrderImportUploadStepDesktop
            importFile={importFile}
            isImportValidating={isImportValidating}
            importErrorMsg={importErrorMsg}
            isDragOver={isDragOver}
            setIsDragOver={setIsDragOver}
            fileInputRef={fileInputRef}
            handleFileChange={handleFileChange}
            handleValidateImport={handleValidateImport}
          />
        )}

        {activeStep === 2 && (
          <MaxxPurchaseOrderImportReviewStepDesktop
            {...props}
            totalOrders={totalOrders}
            totalLines={totalLines}
            errorsCount={errorsCount}
            duplicateCount={duplicateCount}
          />
        )}

        {activeStep === 3 && (
          <MaxxPurchaseOrderImportCommitStepDesktop
            importProgress={importProgress}
            totalOrders={totalOrders}
            onGoBack={onGoBack}
            handleReset={handleReset}
          />
        )}
      </div>
    </div>
  );
};

export const PurchaseOrderImportPageDesktop = MaxxPurchaseOrderImportPageDesktop;
