import React from 'react';
import { 
  Upload, FileSpreadsheet, CheckCircle2, 
  Download, RefreshCw, ArrowLeft, X 
} from 'lucide-react';
import { ContactImportPageDesktopProps } from './ContactImportPage.types';
import { 
  ContactImportErrorsTable, ContactImportDuplicatesTable, 
  ContactImportPreviewTable, ContactImportHistoryTable 
} from './ContactImportTables';
import { contactImportStyles } from './ContactImport.styles';

export const ContactImportPageMobile: React.FC<ContactImportPageDesktopProps> = ({
  onGoBack,
  onClose,
  importFile,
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
  onRetryFailed,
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
  const totalOrgs = parsedDataSummary.organisations?.length || 0;
  const totalContacts = parsedDataSummary.contacts?.length || 0;
  const totalAddresses = parsedDataSummary.addresses?.length || 0;
  const totalRecords = totalOrgs + totalContacts + totalAddresses;

  return (
    <div style={contactImportStyles.pageContainerMobile}>
      {/* Mobile Sticky Header */}
      <div style={contactImportStyles.headerBarMobile}>
        <button
          type="button"
          onClick={onGoBack}
          style={contactImportStyles.backBtnMobile}
        >
          {onClose ? <X size={20} /> : <ArrowLeft size={20} />}
        </button>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>Contact Staging</div>
          <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Step {activeStep} of 3</div>
        </div>

        <button
          type="button"
          onClick={handleDownloadSampleTemplate}
          style={{
            backgroundColor: 'transparent',
            border: 'none',
            color: '#0284c7',
            padding: '0.25rem',
            display: 'flex',
            alignItems: 'center',
            cursor: 'pointer',
          }}
          title="Template"
        >
          <Download size={20} />
        </button>
      </div>

      <div style={contactImportStyles.mainContentMobile}>

        {/* STEP 1: Upload & Validate */}
        {activeStep === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            
            {/* Strategy selector */}
            <div style={contactImportStyles.card}>
              <div style={contactImportStyles.strategySelectTitle}>Ingestion Strategy:</div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setImportStrategy('PARTIAL')}
                  style={{
                    flex: 1,
                    padding: '0.5rem',
                    borderRadius: '6px',
                    border: '1px solid',
                    borderColor: importStrategy === 'PARTIAL' ? '#0284c7' : '#cbd5e1',
                    backgroundColor: importStrategy === 'PARTIAL' ? '#e0f2fe' : '#ffffff',
                    color: importStrategy === 'PARTIAL' ? '#0369a1' : '#475569',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  PARTIAL (Skip Errors)
                </button>
                <button
                  type="button"
                  onClick={() => setImportStrategy('ALL_OR_NOTHING')}
                  style={{
                    flex: 1,
                    padding: '0.5rem',
                    borderRadius: '6px',
                    border: '1px solid',
                    borderColor: importStrategy === 'ALL_OR_NOTHING' ? '#0284c7' : '#cbd5e1',
                    backgroundColor: importStrategy === 'ALL_OR_NOTHING' ? '#e0f2fe' : '#ffffff',
                    color: importStrategy === 'ALL_OR_NOTHING' ? '#0369a1' : '#475569',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  ALL OR NOTHING (Strict)
                </button>
              </div>
            </div>

            {/* File Upload card */}
            <div
              onClick={() => fileInputRef.current?.click()}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '12px',
                border: '2px dashed',
                borderColor: importFile ? '#16a34a' : '#cbd5e1',
                padding: '2rem 1rem',
                textAlign: 'center',
                cursor: 'pointer',
              }}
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
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{
                  ...contactImportStyles.dropzoneIconBox,
                  width: '44px',
                  height: '44px',
                  backgroundColor: importFile ? '#dcfce7' : '#e0f2fe',
                  color: importFile ? '#16a34a' : '#0284c7',
                }}>
                  {importFile ? <FileSpreadsheet size={22} /> : <Upload size={22} />}
                </div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>
                  {importFile ? importFile.name : 'Tap to select Excel file'}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  {importFile ? `${(importFile.size / 1024).toFixed(1)} KB` : 'Excel workbook: Contacts, Addresses, Organisations'}
                </div>
              </div>
            </div>

            {importErrorMsg && (
              <div style={contactImportStyles.errorMessageBanner}>
                {importErrorMsg}
              </div>
            )}

            <button
              type="button"
              onClick={handleValidateImport}
              disabled={!importFile || isImportValidating}
              style={{
                padding: '0.75rem',
                borderRadius: '8px',
                backgroundColor: !importFile || isImportValidating ? '#94a3b8' : '#0284c7',
                color: '#ffffff',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: !importFile || isImportValidating ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
              }}
            >
              {isImportValidating ? <RefreshCw size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
              <span>{isImportValidating ? 'Validating Sheets...' : 'Inspect & Validate Dataset'}</span>
            </button>
          </div>
        )}

        {/* STEP 2: Staging Review & Cleaning */}
        {activeStep === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            
            {/* KPI Overview */}
            <div style={contactImportStyles.mobileKpiGrid}>
              <div style={contactImportStyles.mobileKpiCard}>
                <span style={contactImportStyles.mobileKpiLabel}>Orgs / People</span>
                <span style={{ fontSize: '1rem', fontWeight: 800, color: '#0284c7' }}>{totalOrgs + totalContacts}</span>
              </div>
              <div style={contactImportStyles.mobileKpiCard}>
                <span style={contactImportStyles.mobileKpiLabel}>Errors</span>
                <span style={{ fontSize: '1rem', fontWeight: 800, color: errorsCount > 0 ? '#dc2626' : '#16a34a' }}>{errorsCount}</span>
              </div>
              <div style={contactImportStyles.mobileKpiCard}>
                <span style={contactImportStyles.mobileKpiLabel}>Duplicates</span>
                <span style={{ fontSize: '1rem', fontWeight: 800, color: duplicateCount > 0 ? '#ea580c' : '#16a34a' }}>{duplicateCount}</span>
              </div>
            </div>

            {/* Tab Navigation */}
            <div style={contactImportStyles.mobileTabNav}>
              {[
                { id: 'errors', label: `Errors (${errorsCount})` },
                { id: 'duplicates', label: `Dups (${duplicateCount})` },
                { id: 'preview', label: `Preview (${totalRecords})` },
                { id: 'history', label: 'History' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id as any)}
                  style={{
                    padding: '0.4rem 0.75rem',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    border: '1px solid',
                    borderColor: activeTab === t.id ? '#0284c7' : '#cbd5e1',
                    backgroundColor: activeTab === t.id ? '#0284c7' : '#ffffff',
                    color: activeTab === t.id ? '#ffffff' : '#475569',
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tables */}
            <div style={{ ...contactImportStyles.card, padding: 0 }}>
              {activeTab === 'errors' && (
                <ContactImportErrorsTable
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
                <ContactImportDuplicatesTable
                  duplicateRecords={duplicateRecords}
                  onDeduplicateKeepFirst={handleDeduplicateKeepFirst}
                  onRemoveSingleDuplicateRow={handleRemoveSingleDuplicateRow}
                />
              )}

              {activeTab === 'preview' && (
                <ContactImportPreviewTable
                  parsedDataSummary={parsedDataSummary}
                  onDownloadCleanedExcel={handleDownloadCleanedExcel}
                />
              )}

              {activeTab === 'history' && (
                <ContactImportHistoryTable
                  historyJobs={historyJobs}
                  loadingHistory={loadingHistory}
                  onRefreshHistory={onRefreshHistory}
                  onDownloadErrorSheet={onDownloadErrorSheet}
                  onRetryFailed={onRetryFailed}
                />
              )}
            </div>

          </div>
        )}

        {/* STEP 3: Staged Execution */}
        {activeStep === 3 && (
          <div style={{ ...contactImportStyles.card, textAlign: 'center', padding: '1.5rem' }}>
            {importProgress.status === 'processing' ? (
              <div>
                <RefreshCw size={28} className="animate-spin" style={{ color: '#0284c7', margin: '0 auto 1rem' }} />
                <div style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.5rem' }}>Ingesting Staged Records...</div>
                <div style={{
                  width: '100%',
                  height: '8px',
                  backgroundColor: '#e2e8f0',
                  borderRadius: '4px',
                  overflow: 'hidden',
                  margin: '1rem 0',
                }}>
                  <div style={{
                    height: '100%',
                    backgroundColor: '#0284c7',
                    width: `${importProgress.total > 0 ? Math.min(100, Math.round((importProgress.processed / importProgress.total) * 100)) : 50}%`,
                  }} />
                </div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  Processed {importProgress.processed} of {importProgress.total}
                </div>
              </div>
            ) : (
              <div>
                <CheckCircle2 size={32} style={{ color: '#16a34a', margin: '0 auto 1rem' }} />
                <div style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.5rem' }}>Ingestion Completed!</div>
                <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.5rem' }}>
                  Imported {importProgress.processed} records successfully.
                </div>
                <button
                  type="button"
                  onClick={onGoBack}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    backgroundColor: '#0284c7',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  View Contacts
                </button>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Sticky Bottom Actions in Step 2 */}
      {activeStep === 2 && (
        <div style={contactImportStyles.mobileFixedBottom}>
          {duplicateCount > 0 && (
            <button
              type="button"
              onClick={handleDeduplicateKeepFirst}
              style={{
                flex: 1,
                padding: '0.6rem',
                backgroundColor: '#fff7ed',
                border: '1px solid #fed7aa',
                borderRadius: '6px',
                fontSize: '0.75rem',
                fontWeight: 700,
                color: '#c2410c',
                cursor: 'pointer',
              }}
            >
              Deduplicate
            </button>
          )}

          {errorsCount > 0 && (
            <button
              type="button"
              onClick={handlePurgeAllInvalidRows}
              style={{
                flex: 1,
                padding: '0.6rem',
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '6px',
                fontSize: '0.75rem',
                fontWeight: 700,
                color: '#dc2626',
                cursor: 'pointer',
              }}
            >
              Purge Bad Rows
            </button>
          )}

          <button
            type="button"
            onClick={handleCommitImport}
            disabled={totalRecords === 0}
            style={{
              flex: 2,
              padding: '0.6rem',
              backgroundColor: '#16a34a',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              fontSize: '0.8rem',
              fontWeight: 700,
              cursor: totalRecords === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            Commit Staged Records
          </button>
        </div>
      )}
    </div>
  );
};
