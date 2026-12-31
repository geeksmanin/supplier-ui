import React from 'react';
import { 
  Users, CheckCircle2, 
  Download, ArrowLeft, X, Check, ChevronRight
} from 'lucide-react';
import { 
  ContactImportErrorsTable, ContactImportDuplicatesTable, 
  ContactImportPreviewTable, ContactImportHistoryTable 
} from './ContactImportTables';
import { ContactImportStep1Upload } from './ContactImportStep1Upload';
import { ContactImportStep3Progress } from './ContactImportStep3Progress';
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
          <ContactImportStep1Upload
            importStrategy={importStrategy}
            setImportStrategy={setImportStrategy}
            importFile={importFile}
            isImportValidating={isImportValidating}
            importErrorMsg={importErrorMsg}
            handleFileChange={handleFileChange}
            handleValidateImport={handleValidateImport}
          />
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
          <ContactImportStep3Progress
            importProgress={importProgress}
            handleReset={handleReset}
            onGoBack={onGoBack}
          />
        )}

      </div>
    </div>
  );
};
