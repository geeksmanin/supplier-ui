import React from 'react';
import { 
  Building2, Upload, FileSpreadsheet, CheckCircle2, ShieldAlert, 
  Download, RefreshCw, ArrowLeft, X, Sparkles, Trash2, Clock
} from 'lucide-react';
import { OrganisationImportPageDesktopProps } from './OrganisationImportPage.types';
import { OrganisationImportHistoryTable } from './OrganisationImportHistoryTable';
import { organisationImportStyles } from './OrganisationImport.styles';

export const OrganisationImportPageMobile: React.FC<OrganisationImportPageDesktopProps> = ({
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
    <div style={organisationImportStyles.pageMobile}>
      {/* Mobile Top Navigation */}
      <div style={organisationImportStyles.headerMobile}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            onClick={onGoBack}
            style={organisationImportStyles.backBtnMobile}
          >
            {onClose ? <X size={20} /> : <ArrowLeft size={20} />}
          </button>
          <div>
            <h1 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Bulk Import
            </h1>
            <span style={{ fontSize: '0.725rem', color: '#64748b' }}>
              Organisations & Contacts
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          <button
            onClick={() => setActiveTab(activeTab === 'history' ? 'errors' : 'history')}
            style={activeTab === 'history' ? organisationImportStyles.btnSecondaryActive : organisationImportStyles.btnSecondary}
          >
            <Clock size={13} color={activeTab === 'history' ? '#ffffff' : '#0284c7'} />
            <span>History ({historyJobs ? historyJobs.length : 0})</span>
          </button>

          <button
            onClick={handleDownloadSampleTemplate}
            style={organisationImportStyles.btnSecondary}
          >
            <Download size={13} />
            <span>Template</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={organisationImportStyles.mainAreaMobile}>
        {/* Step 1: Upload OR View History */}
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
            <div style={organisationImportStyles.mobileUploadCard}>
              <div style={organisationImportStyles.mobileUploadIconWrap}>
                <FileSpreadsheet size={28} />
              </div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.25rem' }}>
                Upload Excel Template
              </h2>
              <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0 0 1.25rem' }}>
                Upload completed .xlsx file with Organisations & Contacts.
              </p>

              <div style={organisationImportStyles.dropzoneMobile}>
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                  style={{ display: 'none' }}
                  id="org-excel-file-input-mobile"
                />
                <label htmlFor="org-excel-file-input-mobile" style={{ cursor: 'pointer', display: 'block' }}>
                  <Upload size={26} color="#94a3b8" style={{ margin: '0 auto 0.5rem' }} />
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0284c7' }}>
                    {importFile ? importFile.name : 'Choose Excel file'}
                  </div>
                </label>
              </div>

              {importErrorMsg && (
                <div style={organisationImportStyles.errorBanner}>
                  {importErrorMsg}
                </div>
              )}
            </div>
          )
        )}

        {/* Step 2: Validation & Duplicates */}
        {activeStep === 2 && importResponse && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Mobile Summary Cards Stack */}
            <div style={organisationImportStyles.statGridMobile}>
              <div style={organisationImportStyles.mobileStatCard}>
                <div style={organisationImportStyles.mobileStatLabel}>Orgs</div>
                <div style={organisationImportStyles.mobileStatValue}>
                  {parsedDataSummary.organisations.length}
                </div>
              </div>
              <div style={organisationImportStyles.mobileStatCard}>
                <div style={organisationImportStyles.mobileStatLabel}>Contacts</div>
                <div style={organisationImportStyles.mobileStatValue}>
                  {parsedDataSummary.contacts.length}
                </div>
              </div>
              <div style={organisationImportStyles.mobileStatCard}>
                <div style={organisationImportStyles.mobileStatLabel}>Addrs</div>
                <div style={organisationImportStyles.mobileStatValue}>
                  {parsedDataSummary.addresses.length}
                </div>
              </div>
              <div style={organisationImportStyles.mobileStatCard}>
                <div style={organisationImportStyles.mobileStatLabel}>Errors</div>
                <div style={importResponse.errors?.length > 0 ? organisationImportStyles.mobileStatValueError : organisationImportStyles.mobileStatValueSuccess}>
                  {importResponse.errors ? importResponse.errors.length : 0}
                </div>
              </div>
              <div style={organisationImportStyles.mobileStatCard}>
                <div style={organisationImportStyles.mobileStatLabel}>Duplicates</div>
                <div style={duplicateRecords.length > 0 ? organisationImportStyles.mobileStatValueWarning : organisationImportStyles.mobileStatValueSuccess}>
                  {duplicateRecords.length}
                </div>
              </div>
            </div>

            {/* Mobile View Mode Tabs */}
            <div style={organisationImportStyles.mobileTabGroup}>
              <button
                onClick={() => setActiveTab('errors')}
                style={activeTab === 'errors' ? organisationImportStyles.mobileTabBtnActive : organisationImportStyles.mobileTabBtnInactive}
              >
                Errors ({importResponse.errors ? importResponse.errors.length : 0})
              </button>
              <button
                onClick={() => setActiveTab('duplicates')}
                style={activeTab === 'duplicates' ? organisationImportStyles.mobileTabBtnActive : organisationImportStyles.mobileTabBtnInactive}
              >
                Duplicates ({duplicateRecords.length})
              </button>
              <button
                onClick={() => setActiveTab('preview')}
                style={activeTab === 'preview' ? organisationImportStyles.mobileTabBtnActive : organisationImportStyles.mobileTabBtnInactive}
              >
                Data Summary
              </button>
              <button
                onClick={() => setActiveTab('history')}
                style={activeTab === 'history' ? organisationImportStyles.mobileTabBtnActive : organisationImportStyles.mobileTabBtnInactive}
              >
                History ({historyJobs ? historyJobs.length : 0})
              </button>
            </div>

            {/* Mobile Tab Views */}
            {activeTab === 'errors' && (
              <div style={organisationImportStyles.card}>
                 {importResponse.errors && importResponse.errors.length > 0 && (
                  <div style={{ padding: '0.75rem', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={handlePurgeAllInvalidRows}
                      disabled={isImportValidating}
                      style={organisationImportStyles.mobilePurgeAllBtn}
                    >
                      <Trash2 size={13} />
                      <span>Purge All ({importResponse.errors.length})</span>
                    </button>
                    <button
                      onClick={handleDownloadInvalidRowsOnly}
                      style={organisationImportStyles.mobileDownloadInvalidBtn}
                    >
                      <Download size={13} />
                      <span>Download Invalid</span>
                    </button>
                    <button
                      onClick={handleDownloadCleanedExcel}
                      style={organisationImportStyles.mobileDownloadUpdatedBtn}
                    >
                      <Download size={13} />
                      <span>Download Updated</span>
                    </button>
                  </div>
                )}
                {filteredErrors.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0.75rem' }}>
                    {filteredErrors.map((err: any, idx: number) => (
                      <div key={idx} style={organisationImportStyles.mobileErrorCard}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#dc2626' }}>
                            {err.sheet_name} • Row #{err.row_index}
                          </span>
                          <button
                            onClick={() => handleRemoveSingleInvalidRow(err)}
                            style={organisationImportStyles.mobileRemoveBtn}
                          >
                            Remove
                          </button>
                        </div>
                        <div style={{ fontSize: '0.775rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.2rem' }}>
                          Field: {err.field}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#991b1b' }}>
                          {err.message}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={organisationImportStyles.mobileSuccessEmptyState}>
                    <CheckCircle2 size={36} style={{ margin: '0 auto 0.5rem' }} />
                    <div>No validation errors found!</div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'duplicates' && (
              <div style={organisationImportStyles.card}>
                {duplicateRecords.length > 0 && (
                  <div style={{ padding: '0.75rem', borderBottom: '1px solid #e2e8f0' }}>
                    <button
                      onClick={handleDeduplicateKeepFirst}
                      disabled={isImportValidating}
                      style={organisationImportStyles.mobileDeduplicateBtn}
                    >
                      <Sparkles size={14} />
                      <span>Deduplicate (Keep First)</span>
                    </button>
                  </div>
                )}
                {duplicateRecords.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0.75rem' }}>
                    {duplicateRecords.map((dup) => (
                      <div key={dup.id} style={organisationImportStyles.mobileDuplicateCard}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#b45309' }}>
                            {dup.sheet_name} • {dup.field}
                          </span>
                          <button
                            onClick={() => handleRemoveSingleDuplicateRow(dup)}
                            style={organisationImportStyles.mobileRemoveBtn}
                          >
                            Remove
                          </button>
                        </div>
                        <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.2rem' }}>
                          {dup.value}
                        </div>
                        <div style={{ fontSize: '0.725rem', color: '#64748b' }}>
                          Row #{dup.duplicate_row_index} duplicates Row #{dup.first_row_index}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={organisationImportStyles.mobileSuccessEmptyState}>
                    <CheckCircle2 size={36} style={{ margin: '0 auto 0.5rem' }} />
                    <div>No duplicate records found!</div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'history' && (
              <div style={organisationImportStyles.card}>
                <OrganisationImportHistoryTable
                  historyJobs={historyJobs}
                  loadingHistory={loadingHistory}
                  onRefreshHistory={onRefreshHistory}
                  onDownloadErrorSheet={onDownloadErrorSheet}
                />
              </div>
            )}

            {activeTab === 'preview' && (
              <div style={{ ...organisationImportStyles.card, padding: '1rem' }}>
                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Organisations: {parsedDataSummary.organisations.length}</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, marginTop: '0.4rem' }}>Contacts: {parsedDataSummary.contacts.length}</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, marginTop: '0.4rem' }}>Addresses: {parsedDataSummary.addresses.length}</div>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Real-Time Percentage Progress & Completion */}
        {activeStep === 3 && (
          <div style={organisationImportStyles.mobileStep3Card}>
            {importProgress.status === 'processing' || importProgress.status === 'pending' || (!importProgress.status && isImportValidating) ? (
              <div>
                <RefreshCw size={40} color="#0284c7" className="animate-spin" style={{ margin: '0 auto 1rem' }} />
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.4rem' }}>
                  Processing Import...
                </h2>
                <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0 0 1rem' }}>
                  Staging records and validating constraints in the background.
                </p>

                <div style={organisationImportStyles.mobileProgressBarBg}>
                  <div style={{
                    ...organisationImportStyles.mobileProgressBarFill,
                    width: `${importProgress.total > 0 ? Math.min(100, Math.round((importProgress.processed / importProgress.total) * 100)) : 45}%`,
                  }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>
                  <span>{importProgress.total > 0 ? `${Math.round((importProgress.processed / importProgress.total) * 100)}%` : 'Processing...'}</span>
                  <span>{importProgress.processed} / {importProgress.total || '—'} rows</span>
                </div>
              </div>
            ) : (
              <div>
                {importProgress.status === 'failed' ? (
                  <ShieldAlert size={48} color="#dc2626" style={{ margin: '0 auto 1rem' }} />
                ) : (
                  <CheckCircle2 size={48} color="#16a34a" style={{ margin: '0 auto 1rem' }} />
                )}
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.5rem' }}>
                  {importProgress.status === 'failed' ? 'Import Failed / Rolled Back' : 'Import Executed!'}
                </h2>
                <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 1.5rem' }}>
                  {importProgress.status === 'failed'
                    ? 'Strict all-or-nothing policy rolled back the transaction due to row errors.'
                    : `Processed ${parsedDataSummary.organisations.length} organisations, ${parsedDataSummary.contacts.length} contacts, and ${parsedDataSummary.addresses.length} addresses into the master database.`}
                </p>

                {importProgress.error_sheet_link && (
                  <div style={{ marginBottom: '1rem' }}>
                    <a
                      href={importProgress.error_sheet_link}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.4rem',
                        padding: '0.65rem 1rem',
                        borderRadius: '8px',
                        backgroundColor: '#fef2f2',
                        color: '#dc2626',
                        fontWeight: 700,
                        fontSize: '0.8rem',
                        textDecoration: 'none',
                        border: '1px solid #fecaca',
                        width: '100%',
                        boxSizing: 'border-box',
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

      {/* Sticky Bottom Action Bar for Mobile */}
      <div style={organisationImportStyles.mobileFixedBottom}>
        {activeStep === 1 && (
          <button
            onClick={handleValidateImport}
            disabled={!importFile || isImportValidating}
            style={!importFile || isImportValidating ? organisationImportStyles.validateBtnDisabled : organisationImportStyles.validateBtnPrimary}
          >
            {isImportValidating ? 'Validating...' : 'Validate Template Data →'}
          </button>
        )}

        {activeStep === 2 && (
          <button
            onClick={handleCommitImport}
            disabled={isImportValidating || (importStrategy === 'ALL_OR_NOTHING' && importResponse.errors && importResponse.errors.length > 0)}
            style={isImportValidating || (importStrategy === 'ALL_OR_NOTHING' && importResponse.errors && importResponse.errors.length > 0) ? organisationImportStyles.mobileExecuteBtnDisabled : organisationImportStyles.mobileExecuteBtnActive}
          >
            {isImportValidating ? 'Dispatching Import...' : 'Execute Import →'}
          </button>
        )}
      </div>
    </div>
  );
};
