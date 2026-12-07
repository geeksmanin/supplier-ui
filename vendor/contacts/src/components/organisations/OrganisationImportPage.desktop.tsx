import React from 'react';
import { 
  Building2, Upload, FileSpreadsheet, CheckCircle2, ShieldAlert, 
  Download, RefreshCw, ArrowLeft, X, FileText, Layers, Check, Clock
} from 'lucide-react';
import { DuplicateRecordItem } from './OrganisationImportPage';
import { OrganisationImportErrorsTable } from './OrganisationImportErrorsTable';
import { OrganisationImportDuplicatesTable } from './OrganisationImportDuplicatesTable';
import { OrganisationImportHistoryTable, ImportJobLog } from './OrganisationImportHistoryTable';
import { organisationImportStyles } from './OrganisationImport.styles';
import { OrganisationImportPageProps, OrganisationImportPageDesktopProps } from './OrganisationImportPage.types';

export type { OrganisationImportPageProps, OrganisationImportPageDesktopProps };

export const OrganisationImportPageDesktop: React.FC<OrganisationImportPageDesktopProps> = ({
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
  return (
    <div style={organisationImportStyles.pageDesktop}>
      {/* Top Header Bar */}
      <div style={organisationImportStyles.headerDesktop}>
        <div style={organisationImportStyles.headerLeftGroup}>
          <button
            onClick={onGoBack}
            style={organisationImportStyles.backBtnDesktop}
          >
            {onClose ? <X size={18} /> : <ArrowLeft size={18} />}
            <span>{onClose ? 'Close' : 'Back to Organisations'}</span>
          </button>
          <div style={organisationImportStyles.titleGroup}>
            <div style={organisationImportStyles.iconBadge}>
              <Building2 size={24} />
            </div>
            <div>
              <h1 style={organisationImportStyles.title}>
                Bulk Import Organisations & Contacts
              </h1>
              <p style={organisationImportStyles.subtitle}>
                Relational spreadsheet validator with automated deduplication & master resolution
              </p>
            </div>
          </div>
        </div>

        {/* Header Action Controls */}
        <div style={organisationImportStyles.headerActions}>
          <button
            onClick={() => setActiveTab(activeTab === 'history' ? 'errors' : 'history')}
            style={activeTab === 'history' ? organisationImportStyles.btnSecondaryActive : organisationImportStyles.btnSecondary}
          >
            <Clock size={16} color={activeTab === 'history' ? '#ffffff' : '#0284c7'} />
            <span>Import History ({historyJobs ? historyJobs.length : 0})</span>
          </button>

          <button
            onClick={handleDownloadSampleTemplate}
            style={organisationImportStyles.btnPrimary}
          >
            <Download size={16} />
            <span>Download Sample Excel</span>
          </button>
          {importFile && (
            <button
              onClick={handleReset}
              style={organisationImportStyles.btnSecondary}
            >
              <RefreshCw size={16} />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Workspace Body */}
      <div style={organisationImportStyles.mainAreaDesktop}>
        
        {/* Wizard Steps Bar */}
        <div style={organisationImportStyles.wizardBarDesktop}>
          {[
            { num: 1, label: '1. Upload Excel File', active: activeStep === 1, done: activeStep > 1 },
            { num: 2, label: '2. Validation & Deduplication', active: activeStep === 2, done: activeStep > 2 },
            { num: 3, label: '3. Execution & Summary', active: activeStep === 3, done: false },
          ].map((st, idx) => (
            <React.Fragment key={st.num}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  ...organisationImportStyles.wizardStepCircle,
                  backgroundColor: st.done ? '#10b981' : st.active ? '#0284c7' : '#f1f5f9',
                  color: st.done || st.active ? '#ffffff' : '#64748b',
                }}>
                  {st.done ? <Check size={18} /> : st.num}
                </div>
                <span style={{
                  fontWeight: st.active ? 700 : 600,
                  color: st.active ? '#0f172a' : '#64748b',
                  fontSize: '0.9rem',
                }}>
                  {st.label}
                </span>
              </div>
              {idx < 2 && (
                <div style={organisationImportStyles.wizardDivider} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Step 1: Upload Excel File OR View History */}
        {activeStep === 1 && (
          activeTab === 'history' ? (
            <div style={organisationImportStyles.card}>
              <OrganisationImportHistoryTable
                historyJobs={historyJobs}
                loadingHistory={loadingHistory}
                onRefreshHistory={onRefreshHistory}
                onDownloadErrorSheet={onDownloadErrorSheet}
              />
            </div>
          ) : (
            <div style={organisationImportStyles.uploadCardDesktop}>
              <div style={organisationImportStyles.step3IconCircle}>
                <FileSpreadsheet size={36} />
              </div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.5rem' }}>
                Upload Organisations Excel Template
              </h2>
              <p style={{ fontSize: '0.875rem', color: '#64748b', margin: '0 0 2rem' }}>
                Upload your completed <code style={{ backgroundColor: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>.xlsx</code> file containing Organisations, Contacts, and Addresses.
              </p>

              <div style={organisationImportStyles.dropzoneDesktop}>
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                  style={{ display: 'none' }}
                  id="org-excel-file-input-desktop"
                />
                <label htmlFor="org-excel-file-input-desktop" style={{ cursor: 'pointer', display: 'block' }}>
                  <Upload size={32} color="#94a3b8" style={{ margin: '0 auto 0.75rem' }} />
                  <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0284c7', marginBottom: '0.25rem' }}>
                    {importFile ? importFile.name : 'Click to select Excel file'}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                    Supports .xlsx and .xls formats up to 25MB
                  </div>
                </label>
              </div>

              {importErrorMsg && (
                <div style={organisationImportStyles.errorBanner}>
                  {importErrorMsg}
                </div>
              )}

              <button
                onClick={handleValidateImport}
                disabled={!importFile || isImportValidating}
                style={!importFile || isImportValidating ? organisationImportStyles.validateBtnDisabled : organisationImportStyles.validateBtnPrimary}
              >
                {isImportValidating ? 'Parsing & Validating Template...' : 'Validate Template Data →'}
              </button>
            </div>
          )
        )}

        {/* Step 2: Validation Workspace & Deduplication */}
        {activeStep === 2 && importResponse && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Status Overview Cards */}
            <div style={organisationImportStyles.statGridDesktop}>
              <div style={organisationImportStyles.statBox}>
                <div style={organisationImportStyles.statLabel}>Organisations</div>
                <div style={organisationImportStyles.statValDark}>
                  {parsedDataSummary.organisations.length}
                </div>
              </div>
              <div style={organisationImportStyles.statBox}>
                <div style={organisationImportStyles.statLabel}>Contacts</div>
                <div style={organisationImportStyles.statValDark}>
                  {parsedDataSummary.contacts.length}
                </div>
              </div>
              <div style={organisationImportStyles.statBox}>
                <div style={organisationImportStyles.statLabel}>Addresses</div>
                <div style={organisationImportStyles.statValDark}>
                  {parsedDataSummary.addresses.length}
                </div>
              </div>
              <div style={organisationImportStyles.statBox}>
                <div style={organisationImportStyles.statLabel}>Validation Errors</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: importResponse.errors?.length > 0 ? '#dc2626' : '#16a34a', marginTop: '0.2rem' }}>
                  {importResponse.errors ? importResponse.errors.length : 0}
                </div>
              </div>
              <div style={organisationImportStyles.statBox}>
                <div style={organisationImportStyles.statLabel}>Duplicate Records</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: duplicateRecords.length > 0 ? '#d97706' : '#16a34a', marginTop: '0.2rem' }}>
                  {duplicateRecords.length}
                </div>
              </div>
              <div style={{ ...organisationImportStyles.statBox, display: 'flex', flexDirection: 'column', gap: '0.5rem', justifyContent: 'center' }}>
                <div style={organisationImportStyles.statLabel}>Import Strategy</div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => setImportStrategy('PARTIAL')}
                    style={{
                      padding: '0.35rem 0.65rem',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      border: importStrategy === 'PARTIAL' ? '1px solid #16a34a' : '1px solid #e2e8f0',
                      backgroundColor: importStrategy === 'PARTIAL' ? '#f0fdf4' : '#ffffff',
                      color: importStrategy === 'PARTIAL' ? '#16a34a' : '#64748b',
                      cursor: 'pointer',
                    }}
                  >
                    Partial
                  </button>
                  <button
                    onClick={() => setImportStrategy('ALL_OR_NOTHING')}
                    style={{
                      padding: '0.35rem 0.65rem',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      border: importStrategy === 'ALL_OR_NOTHING' ? '1px solid #dc2626' : '1px solid #e2e8f0',
                      backgroundColor: importStrategy === 'ALL_OR_NOTHING' ? '#fef2f2' : '#ffffff',
                      color: importStrategy === 'ALL_OR_NOTHING' ? '#dc2626' : '#64748b',
                      cursor: 'pointer',
                    }}
                  >
                    All-or-Nothing
                  </button>
                </div>
              </div>
            </div>

            {/* Main Tabs Container */}
            <div style={organisationImportStyles.card}>
              {/* Workspace Header Tabs */}
              <div style={organisationImportStyles.tabNavHeader}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => setActiveTab('errors')}
                    style={activeTab === 'errors' ? organisationImportStyles.tabBtnSelected : organisationImportStyles.tabBtnDefault}
                  >
                    <ShieldAlert size={16} color={importResponse.errors?.length > 0 ? '#dc2626' : '#64748b'} />
                    <span>Validation Errors ({importResponse.errors ? importResponse.errors.length : 0})</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('duplicates')}
                    style={activeTab === 'duplicates' ? organisationImportStyles.tabBtnSelected : organisationImportStyles.tabBtnDefault}
                  >
                    <Layers size={16} color={duplicateRecords.length > 0 ? '#d97706' : '#64748b'} />
                    <span>Duplicate Warnings ({duplicateRecords.length})</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('preview')}
                    style={activeTab === 'preview' ? organisationImportStyles.tabBtnSelected : organisationImportStyles.tabBtnDefault}
                  >
                    <FileText size={16} />
                    <span>Parsed Sheet Data</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('history')}
                    style={activeTab === 'history' ? organisationImportStyles.tabBtnSelected : organisationImportStyles.tabBtnDefault}
                  >
                    <Clock size={16} color="#0284c7" />
                    <span>Import History ({historyJobs ? historyJobs.length : 0})</span>
                  </button>
                </div>

                <button
                  onClick={handleCommitImport}
                  disabled={isImportValidating || (importStrategy === 'ALL_OR_NOTHING' && importResponse.errors && importResponse.errors.length > 0)}
                  style={{
                    backgroundColor: isImportValidating || (importStrategy === 'ALL_OR_NOTHING' && importResponse.errors && importResponse.errors.length > 0) ? '#cbd5e1' : '#16a34a',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '0.65rem 1.4rem',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    cursor: isImportValidating || (importStrategy === 'ALL_OR_NOTHING' && importResponse.errors && importResponse.errors.length > 0) ? 'not-allowed' : 'pointer',
                    boxShadow: '0 2px 4px rgba(22,163,74,0.25)',
                  }}
                >
                  {isImportValidating ? 'Dispatching...' : 'Execute Import →'}
                </button>
              </div>

              {/* Tab Views */}
              {activeTab === 'errors' && (
                <OrganisationImportErrorsTable
                  errors={importResponse.errors || []}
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
                  onDownloadCleanedExcel={handleDownloadCleanedExcel}
                />
              )}

              {activeTab === 'duplicates' && (
                <OrganisationImportDuplicatesTable
                  duplicateRecords={duplicateRecords}
                  isImportValidating={isImportValidating}
                  onDeduplicateKeepFirst={handleDeduplicateKeepFirst}
                  onRemoveSingleDuplicateRow={handleRemoveSingleDuplicateRow}
                />
              )}

              {activeTab === 'history' && (
                <OrganisationImportHistoryTable
                  historyJobs={historyJobs}
                  loadingHistory={loadingHistory}
                  onRefreshHistory={onRefreshHistory}
                  onDownloadErrorSheet={onDownloadErrorSheet}
                />
              )}

              {activeTab === 'preview' && (
                <div style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                    <div style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Organisations Parsed</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', marginTop: '0.25rem' }}>
                        {parsedDataSummary.organisations.length} entries
                      </div>
                    </div>
                    <div style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Contacts Parsed</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', marginTop: '0.25rem' }}>
                        {parsedDataSummary.contacts.length} entries
                      </div>
                    </div>
                    <div style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Addresses Parsed</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', marginTop: '0.25rem' }}>
                        {parsedDataSummary.addresses.length} entries
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 3: Real-Time Percentage Progress & Completion */}
        {activeStep === 3 && (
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

                {/* Progress Bar Track */}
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
        )}

      </div>
    </div>
  );
};
