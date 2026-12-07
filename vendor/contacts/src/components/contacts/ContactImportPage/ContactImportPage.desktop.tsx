import React from 'react';
import { 
  Users, Upload, FileSpreadsheet, CheckCircle2, 
  Download, RefreshCw, ArrowLeft, X, Check, AlertTriangle, ChevronRight
} from 'lucide-react';
import { 
  ContactImportErrorsTable, ContactImportDuplicatesTable, 
  ContactImportPreviewTable, ContactImportHistoryTable 
} from './ContactImportTables';
import { contactImportStyles } from './ContactImport.styles';
import { ContactImportPageProps, ContactImportPageDesktopProps } from './ContactImportPage.types';

export type { ContactImportPageProps, ContactImportPageDesktopProps };

export const ContactImportPageDesktop: React.FC<ContactImportPageDesktopProps> = ({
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
  const [isDragOver, setIsDragOver] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const errorsCount = importResponse?.errors ? importResponse.errors.length : 0;
  const duplicateCount = duplicateRecords ? duplicateRecords.length : 0;
  const totalOrgs = parsedDataSummary.organisations?.length || 0;
  const totalContacts = parsedDataSummary.contacts?.length || 0;
  const totalAddresses = parsedDataSummary.addresses?.length || 0;
  const totalRecords = totalOrgs + totalContacts + totalAddresses;

  return (
    <div style={contactImportStyles.pageContainerDesktop}>
      {/* Top Header Bar */}
      <div style={contactImportStyles.headerBarDesktop}>
        <div style={contactImportStyles.headerLeftRow}>
          <button
            type="button"
            onClick={onGoBack}
            style={contactImportStyles.backBtnDesktop}
          >
            {onClose ? <X size={18} /> : <ArrowLeft size={18} />}
            <span>{onClose ? 'Close' : 'Back to Contacts'}</span>
          </button>
          <div style={contactImportStyles.headerTitleGroup}>
            <div style={contactImportStyles.headerIconBadge}>
              <Users size={20} />
            </div>
            <div>
              <h1 style={contactImportStyles.headerTitle}>
                Contact & Organisation Data Staging Engine
              </h1>
              <p style={contactImportStyles.headerSubtitle}>
                Multi-sheet Excel staging, schema pre-validation, deduplication & database ingestion
              </p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            type="button"
            onClick={handleDownloadSampleTemplate}
            style={contactImportStyles.downloadTemplateBtn}
            title="Download official multi-sheet sample Excel template"
          >
            <Download size={15} />
            <span>Download Multi-Sheet Template (.xlsx)</span>
          </button>
        </div>
      </div>

      {/* Stepper Wizard Bar */}
      <div style={contactImportStyles.stepperBar}>
        {[
          { num: 1, title: 'Upload & Staging Validation', desc: 'Select multi-sheet workbook & strategy' },
          { num: 2, title: 'Staging Review & Cleaning', desc: 'Inspect errors, duplicates & clean records' },
          { num: 3, title: 'Staged Execution & Verification', desc: 'Commit sanitized records to database' },
        ].map((s, idx) => {
          const isDone = activeStep > s.num;
          const isCurrent = activeStep === s.num;
          return (
            <React.Fragment key={s.num}>
              {idx > 0 && <ChevronRight size={18} style={contactImportStyles.chevronDivider} />}
              <div
                style={{
                  ...contactImportStyles.stepperItem,
                  cursor: isDone ? 'pointer' : 'default',
                  opacity: isCurrent || isDone ? 1 : 0.5,
                }}
                onClick={() => {
                  if (isDone && s.num === 1) handleReset();
                  else if (isDone && s.num === 2) setActiveStep(2);
                }}
              >
                <div style={{
                  ...contactImportStyles.stepperCircle,
                  backgroundColor: isDone ? '#16a34a' : isCurrent ? '#0284c7' : '#e2e8f0',
                  color: isDone || isCurrent ? '#ffffff' : '#64748b',
                }}>
                  {isDone ? <Check size={16} /> : s.num}
                </div>
                <div>
                  <div style={{
                    ...contactImportStyles.stepperTitle,
                    color: isCurrent ? '#0284c7' : '#0f172a',
                  }}>
                    {s.title}
                  </div>
                  <div style={contactImportStyles.stepperDesc}>
                    {s.desc}
                  </div>
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Main Content Area */}
      <div style={contactImportStyles.mainContentDesktop}>

        {/* STEP 1: Upload & Validate */}
        {activeStep === 1 && (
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
        )}

        {/* STEP 2: Staging Review & Cleaning Workspace */}
        {activeStep === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', width: '100%' }}>
            
            {/* Metric KPI Cards */}
            <div style={contactImportStyles.kpiGrid}>
              <div style={contactImportStyles.statBox}>
                <div>
                  <span style={contactImportStyles.kpiTitlePrimary}>Contacts / People</span>
                  <span style={contactImportStyles.kpiValPrimary}>{totalContacts}</span>
                </div>
              </div>

              <div style={contactImportStyles.statBox}>
                <div>
                  <span style={contactImportStyles.kpiTitleSecondary}>Organisations (Optional)</span>
                  <span style={contactImportStyles.kpiValSecondary}>{totalOrgs}</span>
                </div>
              </div>

              <div style={contactImportStyles.statBox}>
                <div>
                  <span style={contactImportStyles.kpiTitleSecondary}>Addresses</span>
                  <span style={contactImportStyles.kpiValPrimary}>{totalAddresses}</span>
                </div>
              </div>

              <div style={contactImportStyles.statBox}>
                <div>
                  <span style={contactImportStyles.kpiTitleSecondary}>Validation Errors</span>
                  <span style={{ fontSize: '1.35rem', fontWeight: 800, color: errorsCount > 0 ? '#dc2626' : '#16a34a' }}>
                    {errorsCount}
                  </span>
                </div>
              </div>

              <div style={contactImportStyles.statBox}>
                <div>
                  <span style={contactImportStyles.kpiTitleSecondary}>Duplicates</span>
                  <span style={{ fontSize: '1.35rem', fontWeight: 800, color: duplicateCount > 0 ? '#ea580c' : '#16a34a' }}>
                    {duplicateCount}
                  </span>
                </div>
              </div>

              <div style={contactImportStyles.statBox}>
                <div>
                  <span style={contactImportStyles.kpiTitleSecondary}>Strategy</span>
                  <span style={contactImportStyles.kpiValStrategy}>
                    {importStrategy}
                  </span>
                </div>
              </div>
            </div>

            {/* Staging Workspace Main Container */}
            <div style={{ ...contactImportStyles.card, padding: 0 }}>
              {/* Tab Navigation Header */}
              <div style={contactImportStyles.tabNavList}>
                {[
                  { id: 'errors', label: 'Validation Errors', count: errorsCount, color: '#dc2626' },
                  { id: 'duplicates', label: 'Duplicates', count: duplicateCount, color: '#ea580c' },
                  { id: 'preview', label: 'Staged Preview', count: totalRecords, color: '#0284c7' },
                  { id: 'history', label: 'Import History', count: historyJobs.length, color: '#64748b' },
                ].map((t) => {
                  const isActive = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id as any)}
                      style={isActive ? contactImportStyles.tabItemActive : contactImportStyles.tabItem}
                    >
                      <span>{t.label}</span>
                      {t.count !== undefined && (
                        <span style={{
                          padding: '0.15rem 0.45rem',
                          borderRadius: '12px',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          backgroundColor: isActive ? '#e0f2fe' : '#e2e8f0',
                          color: isActive ? '#0369a1' : '#475569',
                        }}>
                          {t.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Tab Panels */}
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

            {/* Bottom Action Footer */}
            <div style={contactImportStyles.bottomActionBar}>
              <button
                type="button"
                onClick={() => setActiveStep(1)}
                style={contactImportStyles.btnSecondary}
              >
                <ArrowLeft size={16} />
                <span>Upload Different File</span>
              </button>

              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                {duplicateCount > 0 && (
                  <button
                    type="button"
                    onClick={handleDeduplicateKeepFirst}
                    style={contactImportStyles.btnWarningFilled}
                  >
                    Deduplicate ({duplicateCount})
                  </button>
                )}

                {errorsCount > 0 && (
                  <button
                    type="button"
                    onClick={handlePurgeAllInvalidRows}
                    style={contactImportStyles.btnDangerFilled}
                  >
                    Purge Invalid Rows ({errorsCount})
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCommitImport}
                  disabled={totalRecords === 0 || (importStrategy === 'ALL_OR_NOTHING' && errorsCount > 0)}
                  style={totalRecords === 0 || (importStrategy === 'ALL_OR_NOTHING' && errorsCount > 0) ? contactImportStyles.commitBtnDisabled : contactImportStyles.commitBtnSuccess}
                >
                  <CheckCircle2 size={16} />
                  <span>
                    Commit Staged Records to Database
                  </span>
                </button>
              </div>
            </div>

          </div>
        )}

        {/* STEP 3: Staged Execution & Verification */}
        {activeStep === 3 && (
          <div style={contactImportStyles.step3Container}>
            <div style={contactImportStyles.step3Card}>
              {importProgress.status === 'processing' ? (
                <div>
                  <div style={{
                    ...contactImportStyles.step3IconBox,
                    backgroundColor: '#e0f2fe',
                    color: '#0284c7',
                  }}>
                    <RefreshCw size={32} className="animate-spin" />
                  </div>
                  <h2 style={contactImportStyles.step3Title}>
                    Staging Ingestion in Progress...
                  </h2>
                  <p style={contactImportStyles.step3Subtitle}>
                    Processing SQLite staged batches, resolving entity keys, and executing multi-tenant commit.
                  </p>

                  {/* Progress Bar */}
                  <div style={contactImportStyles.progressBarBg}>
                    <div style={{
                      height: '100%',
                      backgroundColor: '#0284c7',
                      width: `${importProgress.total > 0 ? Math.min(100, Math.round((importProgress.processed / importProgress.total) * 100)) : 45}%`,
                      transition: 'width 0.3s ease',
                    }} />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#64748b' }}>
                    <span>Processed: <b>{importProgress.processed}</b> of <b>{importProgress.total}</b></span>
                    <span>Errors: <b style={{ color: importProgress.errors_count > 0 ? '#dc2626' : '#16a34a' }}>{importProgress.errors_count}</b></span>
                  </div>
                </div>
              ) : (
                <div>
                  <div style={{
                    ...contactImportStyles.step3IconBox,
                    backgroundColor: importProgress.errors_count > 0 && importProgress.processed === 0 ? '#fee2e2' : '#dcfce7',
                    color: importProgress.errors_count > 0 && importProgress.processed === 0 ? '#dc2626' : '#16a34a',
                  }}>
                    {importProgress.errors_count > 0 && importProgress.processed === 0 ? (
                      <AlertTriangle size={32} />
                    ) : (
                      <CheckCircle2 size={32} />
                    )}
                  </div>
                  <h2 style={contactImportStyles.step3Title}>
                    {importProgress.errors_count > 0 && importProgress.processed === 0
                      ? 'Import Execution Failed'
                      : 'Contacts & Organisations Ingestion Completed!'}
                  </h2>
                  <p style={contactImportStyles.step3Subtitle}>
                    {importProgress.errors_count > 0 && importProgress.processed === 0
                      ? 'The batch could not be committed. Please inspect error details.'
                      : `Successfully ingested records into your tenant workspace.`}
                  </p>

                  <div style={contactImportStyles.step3SummaryBox}>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Imported</span>
                      <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#16a34a' }}>{importProgress.processed}</span>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Failed / Skipped</span>
                      <span style={{ fontSize: '1.25rem', fontWeight: 800, color: importProgress.errors_count > 0 ? '#dc2626' : '#64748b' }}>
                        {importProgress.errors_count}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                    <button
                      type="button"
                      onClick={handleReset}
                      style={{
                        padding: '0.65rem 1.25rem',
                        backgroundColor: '#ffffff',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        color: '#475569',
                        cursor: 'pointer',
                      }}
                    >
                      Import Another Dataset
                    </button>
                    <button
                      type="button"
                      onClick={onGoBack}
                      style={{
                        padding: '0.65rem 1.5rem',
                        backgroundColor: '#0284c7',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        color: '#ffffff',
                        cursor: 'pointer',
                        boxShadow: '0 2px 6px rgba(2,132,199,0.25)',
                      }}
                    >
                      View Contacts List
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
