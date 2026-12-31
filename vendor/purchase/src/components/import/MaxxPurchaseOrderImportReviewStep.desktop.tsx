import React from 'react';
import { ShieldAlert, FileText, Clock, AlertTriangle } from 'lucide-react';
import type { MaxxPurchaseOrderImportPageDesktopProps } from './MaxxPurchaseOrderImport.types';
import {
  PurchaseOrderImportErrorsTable,
  PurchaseOrderImportDuplicatesTable,
  PurchaseOrderImportPreviewTable,
  PurchaseOrderImportHistoryTable,
} from './MaxxPurchaseOrderImportTables';
import styles from './MaxxPurchaseOrderImport.module.css';

interface ReviewStepProps extends MaxxPurchaseOrderImportPageDesktopProps {
  totalOrders: number;
  totalLines: number;
  errorsCount: number;
  duplicateCount: number;
}

export const MaxxPurchaseOrderImportReviewStepDesktop: React.FC<ReviewStepProps> = ({
  isImportValidating,
  importResponse,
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
  handleCommitImport,
  handlePurgeAllInvalidRows,
  handleRemoveSingleInvalidRow,
  handleDeduplicateKeepFirst,
  handleRemoveSingleDuplicateRow,
  handleDownloadErrorReport,
  handleDownloadInvalidRowsOnly,
  totalOrders,
  totalLines,
  errorsCount,
  duplicateCount,
}) => (
  <div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
      <div className={styles.card} style={{ padding: '1.25rem' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Purchase Orders</span>
        <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', marginTop: '0.25rem' }}>{totalOrders}</div>
        <span style={{ fontSize: '0.75rem', color: '#059669', fontWeight: 600 }}>Ready to import</span>
      </div>

      <div className={styles.card} style={{ padding: '1.25rem' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Line Items</span>
        <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0284c7', marginTop: '0.25rem' }}>{totalLines}</div>
        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Across all purchase orders</span>
      </div>

      <div className={styles.card} style={{ padding: '1.25rem' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Validation Errors</span>
        <div style={{ fontSize: '1.75rem', fontWeight: 800, color: errorsCount > 0 ? '#dc2626' : '#16a34a', marginTop: '0.25rem' }}>{errorsCount}</div>
        <span style={{ fontSize: '0.75rem', color: errorsCount > 0 ? '#dc2626' : '#16a34a', fontWeight: 600 }}>
          {errorsCount > 0 ? 'Requires attention or purge' : 'Passed clean validation'}
        </span>
      </div>

      <div className={styles.card} style={{ padding: '1.25rem' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Duplicates Found</span>
        <div style={{ fontSize: '1.75rem', fontWeight: 800, color: duplicateCount > 0 ? '#d97706' : '#16a34a', marginTop: '0.25rem' }}>{duplicateCount}</div>
        <span style={{ fontSize: '0.75rem', color: duplicateCount > 0 ? '#d97706' : '#16a34a', fontWeight: 600 }}>
          {duplicateCount > 0 ? 'Duplicate PO numbers' : 'All identifiers unique'}
        </span>
      </div>
    </div>

    <div className={styles.card} style={{ padding: '1rem 1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#334155' }}>Execution Strategy:</span>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: '#475569', cursor: 'pointer' }}>
          <input type="radio" name="strategy" value="PARTIAL" checked={importStrategy === 'PARTIAL'} onChange={() => setImportStrategy('PARTIAL')} />
          <span><strong>Partial Import:</strong> Skip invalid rows and import all valid purchase orders</span>
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: '#475569', cursor: 'pointer' }}>
          <input type="radio" name="strategy" value="ALL_OR_NOTHING" checked={importStrategy === 'ALL_OR_NOTHING'} onChange={() => setImportStrategy('ALL_OR_NOTHING')} />
          <span><strong>Strict (All or Nothing):</strong> Abort batch if any validation error persists</span>
        </label>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button type="button" onClick={() => setActiveStep(1)} className={styles.btnSecondary}>
          ← Change File
        </button>
        <button
          type="button"
          disabled={isImportValidating || (importStrategy === 'ALL_OR_NOTHING' && errorsCount > 0)}
          onClick={handleCommitImport}
          className={styles.btnPrimary}
          style={{ backgroundColor: importStrategy === 'ALL_OR_NOTHING' && errorsCount > 0 ? '#94a3b8' : '#059669' }}
        >
          Import {totalOrders} Purchase Orders Now →
        </button>
      </div>
    </div>

    <div className={styles.card} style={{ overflow: 'hidden' }}>
      <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc', padding: '0 1rem' }}>
        <button
          type="button"
          onClick={() => setActiveTab('errors')}
          style={{ padding: '0.85rem 1.25rem', border: 'none', borderBottom: activeTab === 'errors' ? '3px solid #dc2626' : '3px solid transparent', backgroundColor: 'transparent', fontSize: '0.85rem', fontWeight: 700, color: activeTab === 'errors' ? '#dc2626' : '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
        >
          <ShieldAlert size={16} />
          <span>Validation Errors ({errorsCount})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('duplicates')}
          style={{ padding: '0.85rem 1.25rem', border: 'none', borderBottom: activeTab === 'duplicates' ? '3px solid #d97706' : '3px solid transparent', backgroundColor: 'transparent', fontSize: '0.85rem', fontWeight: 700, color: activeTab === 'duplicates' ? '#d97706' : '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
        >
          <AlertTriangle size={16} />
          <span>Duplicates ({duplicateCount})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('preview')}
          style={{ padding: '0.85rem 1.25rem', border: 'none', borderBottom: activeTab === 'preview' ? '3px solid #0284c7' : '3px solid transparent', backgroundColor: 'transparent', fontSize: '0.85rem', fontWeight: 700, color: activeTab === 'preview' ? '#0284c7' : '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
        >
          <FileText size={16} />
          <span>Data Preview ({totalOrders} orders / {totalLines} items)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('history')}
          style={{ padding: '0.85rem 1.25rem', border: 'none', borderBottom: activeTab === 'history' ? '3px solid #0f172a' : '3px solid transparent', backgroundColor: 'transparent', fontSize: '0.85rem', fontWeight: 700, color: activeTab === 'history' ? '#0f172a' : '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
        >
          <Clock size={16} />
          <span>Import History ({historyJobs?.length || 0})</span>
        </button>
      </div>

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

        {activeTab === 'preview' && <PurchaseOrderImportPreviewTable parsedDataSummary={parsedDataSummary} />}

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
);
