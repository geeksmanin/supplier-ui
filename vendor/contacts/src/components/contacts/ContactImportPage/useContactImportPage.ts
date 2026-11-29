import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useToast } from '@geeksman/core-ui';
import { useEntityImport } from '../../../hooks/useEntityImport';
import { DuplicateContactItem, ImportJobLog } from './ContactImportTables';
import {
  parseContactsExcelFile,
  validateParsedContacts,
  buildSanitizedContactsUploadFile,
  downloadContactsSampleWorkbook,
  downloadContactsErrorWorkbook,
  downloadContactsInvalidWorkbook,
  downloadContactsCleanedWorkbook,
  ParsedContactsSummary,
} from './contactImportHelpers';

export interface ContactImportPageProps {
  onBack?: () => void;
  onClose?: () => void;
  apiClient?: any;
  showToast?: (msg: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
  onImportComplete?: () => void;
}

export function useContactImportPage({
  onBack,
  onClose,
  apiClient: passedApiClient,
  showToast: passedShowToast,
  onImportComplete,
}: ContactImportPageProps) {
  const {
    fetchImportHistory: loadImportHistory,
    validateImport: runValidateImport,
    fetchJobProgress: runFetchJobProgress,
    uploadImport: runUploadImport,
    retryFailedJob: runRetryFailedJob,
  } = useEntityImport(passedApiClient);
  const client = passedApiClient;

  let navigate: any = () => {};
  let location: any = { search: '' };
  let showToast: (msg: string, type?: 'success' | 'error' | 'info' | 'warning') => void = passedShowToast || (() => {});
  try {
    navigate = useNavigate();
    location = useLocation();
    if (!passedShowToast) {
      const toast = useToast();
      showToast = toast.showToast || (toast as any);
    }
  } catch {}

  const handleGoBack = () => {
    if (onBack) onBack();
    else if (onClose) onClose();
    else {
      if (typeof window !== 'undefined') window.location.hash = '#/contacts' + (location.search || '');
      try { if (navigate) navigate('/contacts' + (location.search || '')); } catch {}
    }
  };

  const [importFile, setImportFile] = useState<File | null>(null);
  const [isImportValidating, setIsImportValidating] = useState(false);
  const [importResponse, setImportResponse] = useState<any | null>(null);
  const [importErrorMsg, setImportErrorMsg] = useState<string>('');
  const [, setActiveJobId] = useState<string>('');
  const [importStrategy, setImportStrategy] = useState<'PARTIAL' | 'ALL_OR_NOTHING'>('PARTIAL');
  const [importProgress, setImportProgress] = useState<{
    processed: number;
    total: number;
    status: string;
    errors_count: number;
    error_sheet_link: string;
  }>({ processed: 0, total: 0, status: 'idle', errors_count: 0, error_sheet_link: '' });
  const [historyJobs, setHistoryJobs] = useState<ImportJobLog[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);
  const [selectedSheetFilter, setSelectedSheetFilter] = useState<string>('all');
  const [errorSearchQuery, setErrorSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'errors' | 'duplicates' | 'preview' | 'history'>('errors');
  const [parsedDataSummary, setParsedDataSummary] = useState<ParsedContactsSummary>({
    organisations: [],
    contacts: [],
    addresses: [],
  });
  const [duplicateRecords, setDuplicateRecords] = useState<DuplicateContactItem[]>([]);
  const [, setCleanXlsxFile] = useState<File | null>(null);

  const resolveApiUrl = (path: string) => {
    const base = (window as any).__ENV__?.REACT_APP_API_URL || client?.defaults?.baseURL || '/api/v1';
    return base.replace(/\/+$/, '') + (path.startsWith('/') ? path : '/' + path);
  };

  const fetchImportHistory = async () => {
    setLoadingHistory(true);
    try {
      const data = await loadImportHistory('contacts');
      if (Array.isArray(data)) {
        setHistoryJobs(data.filter((j: any) =>
          String(j.entity_type || '').toLowerCase().includes('contact') || String(j.entity_type || '').toLowerCase().includes('org')
        ));
      }
    } catch (e) {
      console.warn('Failed to load import history:', e);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => { fetchImportHistory(); }, []);

  const handleFileChange = (file: File | null) => {
    setImportFile(file);
    setCleanXlsxFile(null);
    setImportErrorMsg('');
    setImportResponse(null);
    setParsedDataSummary({ organisations: [], contacts: [], addresses: [] });
    setDuplicateRecords([]);
  };

  const handleValidateImport = async () => {
    if (!importFile) return;
    setIsImportValidating(true);
    setImportErrorMsg('');
    try {
      const parsed = await parseContactsExcelFile(importFile);
      setParsedDataSummary(parsed);
      const { clientErrors, dups } = validateParsedContacts(parsed);
      setDuplicateRecords(dups);
      try {
        const res = await runValidateImport({
          dry_run: true,
          entity_type: 'contacts',
          payload: { Organisations: parsed.organisations, Contacts: parsed.contacts, Addresses: parsed.addresses },
        });
        const data = res.data?.data || res.data || res;
        const backendErrors = Array.isArray(data.errors) ? data.errors : [];
        setImportResponse({ ...data, errors: [...clientErrors, ...backendErrors] });
      } catch (backendErr) {
        console.warn('Backend validation check skipped/failed, using client rules:', backendErr);
        setImportResponse({ errors: clientErrors });
      }
      setActiveStep(2);
      setActiveTab(clientErrors.length > 0 ? 'errors' : dups.length > 0 ? 'duplicates' : 'preview');
    } catch (err: any) {
      console.error('Validation error:', err);
      setImportErrorMsg(err?.message || 'Failed to parse and validate staging file.');
    } finally {
      setIsImportValidating(false);
    }
  };

  const pollJobProgress = (jobId: string, initialTotal: number) => {
    let attempts = 0;
    const interval = setInterval(async () => {
      attempts++;
      try {
        const pRes = client ? await client.get(`/import/jobs/${jobId}/progress`) : await runFetchJobProgress(jobId);
        const pData = pRes.data?.data || pRes.data || pRes;
        if (pData) {
          const totalCount = pData.total_rows || initialTotal;
          const processedCount = pData.processed_rows ?? pData.imported_rows ?? 0;
          const errorsCount = pData.errors_count || 0;
          const status = (pData.status || '').toLowerCase();
          const isFinished = status === 'success' || status === 'completed' || status === 'partial' || status === 'failed';
          setImportProgress({
            processed: isFinished && processedCount === 0 && errorsCount === 0 ? totalCount : processedCount,
            total: totalCount,
            status: status === 'completed' ? 'success' : status || 'processing',
            errors_count: errorsCount,
            error_sheet_link: pData.error_sheet_link || '',
          });
          if (isFinished || attempts > 60) {
            clearInterval(interval);
            setIsImportValidating(false);
            if (status === 'success' || status === 'completed' || (isFinished && errorsCount === 0)) {
              showToast('Contacts import finished successfully!', 'success');
              if (onImportComplete) onImportComplete();
              fetchImportHistory();
            } else if (status === 'partial') {
              showToast('Import completed with some errors.', 'warning');
              fetchImportHistory();
            } else if (status === 'failed') {
              showToast('Import failed.', 'error');
            }
          }
        }
      } catch (err) {
        console.warn('Job progress poll failed:', err);
        if (attempts > 30) { clearInterval(interval); setIsImportValidating(false); }
      }
    }, 1500);
  };

  const handleCommitImport = async () => {
    if (!importFile && parsedDataSummary.contacts.length === 0 && parsedDataSummary.organisations.length === 0) return;
    setIsImportValidating(true);
    setActiveStep(3);
    const totalRecords = parsedDataSummary.organisations.length + parsedDataSummary.contacts.length + parsedDataSummary.addresses.length;
    setImportProgress({ processed: 0, total: totalRecords, status: 'processing', errors_count: 0, error_sheet_link: '' });
    try {
      const sanitizedUploadFile = buildSanitizedContactsUploadFile(parsedDataSummary);
      const formData = new FormData();
      formData.append('file', sanitizedUploadFile);
      formData.append('entity_type', 'contacts');
      formData.append('strategy', importStrategy);
      const res = await runUploadImport(formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      const data = res.data?.data || res.data || res;
      if (data.job_id) {
        setActiveJobId(data.job_id);
        pollJobProgress(data.job_id, totalRecords);
      } else {
        setImportProgress({
          processed: data.imported_rows ?? totalRecords,
          total: data.total_rows ?? totalRecords,
          status: data.status || 'success',
          errors_count: data.failed_rows ?? 0,
          error_sheet_link: data.error_sheet_link || '',
        });
        setIsImportValidating(false);
        if (data.status === 'success' || data.status === 'completed') {
          showToast('Contacts import finished successfully!', 'success');
          if (onImportComplete) onImportComplete();
        }
        fetchImportHistory();
      }
    } catch (err: any) {
      console.error('Import upload error:', err);
      showToast(err?.message || 'Failed to dispatch import job.', 'error');
      setImportProgress((prev) => ({ ...prev, status: 'failed', errors_count: prev.errors_count || 1 }));
      setIsImportValidating(false);
    }
  };

  const handlePurgeAllInvalidRows = () => {
    const invalidOrgRows = new Set<number>();
    const invalidCntRows = new Set<number>();
    const invalidAddrRows = new Set<number>();
    (importResponse?.errors || []).forEach((e: any) => {
      const s = String(e.sheet_name || '').toLowerCase();
      const r = Number(e.row_number);
      if (s.includes('org')) invalidOrgRows.add(r);
      else if (s.includes('contact') || s.includes('people')) invalidCntRows.add(r);
      else if (s.includes('address')) invalidAddrRows.add(r);
    });
    setParsedDataSummary({
      organisations: parsedDataSummary.organisations.filter((o, idx) => !invalidOrgRows.has(o.__rowNum || idx + 2)),
      contacts: parsedDataSummary.contacts.filter((c, idx) => !invalidCntRows.has(c.__rowNum || idx + 2)),
      addresses: parsedDataSummary.addresses.filter((a, idx) => !invalidAddrRows.has(a.__rowNum || idx + 2)),
    });
    setImportResponse((prev: any) => ({ ...prev, errors: [] }));
    showToast('Purged all invalid rows from staging dataset.', 'info');
  };

  const handleRemoveSingleInvalidRow = (err: any) => {
    const s = String(err.sheet_name || '').toLowerCase();
    const r = Number(err.row_number);
    if (s.includes('org')) setParsedDataSummary((prev) => ({ ...prev, organisations: prev.organisations.filter((o, idx) => (o.__rowNum || idx + 2) !== r) }));
    else if (s.includes('contact') || s.includes('people')) setParsedDataSummary((prev) => ({ ...prev, contacts: prev.contacts.filter((c, idx) => (c.__rowNum || idx + 2) !== r) }));
    else if (s.includes('address')) setParsedDataSummary((prev) => ({ ...prev, addresses: prev.addresses.filter((a, idx) => (a.__rowNum || idx + 2) !== r) }));
    setImportResponse((prev: any) => ({ ...prev, errors: (prev?.errors || []).filter((e: any) => !(e.row_number === err.row_number && e.sheet_name === err.sheet_name)) }));
    showToast(`Removed row #${r} from staging.`, 'info');
  };

  const handleDeduplicateKeepFirst = () => {
    const discardOrgIndexes = new Set<number>();
    const discardCntIndexes = new Set<number>();
    duplicateRecords.forEach((dup) => {
      const s = String(dup.sheet_name || '').toLowerCase();
      if (s.includes('org')) discardOrgIndexes.add(dup.array_index);
      else if (s.includes('contact')) discardCntIndexes.add(dup.array_index);
    });
    setParsedDataSummary((prev) => ({
      organisations: prev.organisations.filter((_, idx) => !discardOrgIndexes.has(idx)),
      contacts: prev.contacts.filter((_, idx) => !discardCntIndexes.has(idx)),
      addresses: prev.addresses,
    }));
    setDuplicateRecords([]);
    showToast('Deduplicated conflicting entries (kept 1st occurrence).', 'success');
  };

  const handleRemoveSingleDuplicateRow = (dup: DuplicateContactItem) => {
    const s = String(dup.sheet_name || '').toLowerCase();
    if (s.includes('org')) setParsedDataSummary((prev) => ({ ...prev, organisations: prev.organisations.filter((_, idx) => idx !== dup.array_index) }));
    else if (s.includes('contact')) setParsedDataSummary((prev) => ({ ...prev, contacts: prev.contacts.filter((_, idx) => idx !== dup.array_index) }));
    setDuplicateRecords((prev) => prev.filter((d) => d.id !== dup.id));
    showToast(`Discarded duplicate row #${dup.duplicate_row_index}.`, 'info');
  };

  const handleDownloadSampleTemplate = () => { downloadContactsSampleWorkbook(); showToast('Downloaded Contacts template (Contacts Sheet 1).', 'success'); };
  const handleDownloadErrorReport = () => {
    const errors = importResponse?.errors || [];
    if (errors.length === 0) { showToast('No errors to export.', 'info'); return; }
    downloadContactsErrorWorkbook(errors);
    showToast('Exported validation errors report.', 'success');
  };
  const handleDownloadInvalidRowsOnly = () => { downloadContactsInvalidWorkbook(importResponse?.errors || [], parsedDataSummary); showToast('Exported invalid rows workbook.', 'success'); };
  const handleDownloadCleanedExcel = () => { downloadContactsCleanedWorkbook(parsedDataSummary); showToast('Exported cleaned multi-sheet workbook.', 'success'); };

  const handleDownloadJobErrorSheet = async (job: ImportJobLog) => {
    try { window.open(job.error_sheet_link || resolveApiUrl(`/import/jobs/${job.job_id || job.id}/errors.xlsx`), '_blank'); }
    catch { showToast('Failed to download error sheet from job.', 'error'); }
  };

  const handleRetryFailed = async (job: ImportJobLog) => {
    try {
      showToast(`Retrying failed records for job ${job.job_id || job.id}...`, 'info');
      const res = client ? await client.post(`/import/jobs/${job.job_id || job.id}/retry-failed`) : await runRetryFailedJob(job.job_id || job.id);
      const data = res.data?.data || res.data || res;
      showToast(data.message || 'Retry initiated successfully.', 'success');
      fetchImportHistory();
    } catch (e: any) { showToast(e?.message || 'Failed to trigger retry.', 'error'); }
  };

  const handleReset = () => {
    setImportFile(null); setCleanXlsxFile(null); setImportResponse(null); setImportErrorMsg(''); setActiveStep(1);
    setParsedDataSummary({ organisations: [], contacts: [], addresses: [] }); setDuplicateRecords([]);
    setImportProgress({ processed: 0, total: 0, status: 'idle', errors_count: 0, error_sheet_link: '' });
  };

  const filteredErrors = (importResponse?.errors || []).filter((e: any) => {
    const sName = String(e.sheet_name || e.SheetName || e.sheet || '').toLowerCase();
    if (selectedSheetFilter !== 'all' && !sName.includes(selectedSheetFilter.toLowerCase())) return false;
    if (errorSearchQuery) {
      const q = errorSearchQuery.toLowerCase();
      return String(e.message || e.Message || '').toLowerCase().includes(q) || String(e.field || e.Field || '').toLowerCase().includes(q) || String(e.value || e.Value || '').toLowerCase().includes(q);
    }
    return true;
  });

  return {
    onGoBack: handleGoBack, onClose, importFile, setImportFile, isImportValidating, importResponse, importErrorMsg,
    activeStep, setActiveStep, selectedSheetFilter, setSelectedSheetFilter, errorSearchQuery, setErrorSearchQuery,
    activeTab, setActiveTab, parsedDataSummary, duplicateRecords, filteredErrors, historyJobs, loadingHistory,
    onRefreshHistory: fetchImportHistory, onDownloadErrorSheet: handleDownloadJobErrorSheet, onRetryFailed: handleRetryFailed,
    importStrategy, setImportStrategy, importProgress, handleFileChange, handleValidateImport, handleCommitImport,
    handlePurgeAllInvalidRows, handleRemoveSingleInvalidRow, handleDeduplicateKeepFirst, handleRemoveSingleDuplicateRow,
    handleDownloadSampleTemplate, handleDownloadErrorReport, handleDownloadCleanedExcel, handleDownloadInvalidRowsOnly, handleReset,
  };
}
