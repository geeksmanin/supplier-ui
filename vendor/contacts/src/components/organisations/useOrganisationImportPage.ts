import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { registerNotificationConsumer, useToast } from '@geeksman/core-ui';
import { useEntityImport } from '../../hooks/useEntityImport';
import {
  DuplicateRecordItem,
  ParsedOrganisationsSummary,
  getErrorSheetName,
  getErrorRowIndex,
  parseOrganisationExcelSheets,
  runOrganisationFallbackChecks,
  computeDuplicateOrganisationRecords,
  exportOrganisationsSampleWorkbook,
  exportOrganisationsCleanedWorkbook,
  exportOrganisationsInvalidWorkbook,
} from './organisationImportHelpers';

export type { DuplicateRecordItem };

export interface OrganisationImportPageProps {
  onBack?: () => void;
  onClose?: () => void;
  apiClient?: any;
  showToast?: (msg: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
  onImportComplete?: () => void;
}

const useMobileLayout = (query = '(max-width: 768px)') => {
  const [matches, setMatches] = useState(() => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false));
  useEffect(() => {
    const media = window.matchMedia(query);
    if (media.matches !== matches) setMatches(media.matches);
    const listener = () => setMatches(media.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [matches, query]);
  return matches;
};

export function useOrganisationImportPage({
  onBack,
  onClose,
  apiClient: passedApiClient,
  showToast: passedShowToast,
  onImportComplete,
}: OrganisationImportPageProps) {
  const {
    fetchImportHistory: loadImportHistory,
    validateImport: runValidateImport,
    uploadImport: runUploadImport,
    commitImport: runCommitImport,
  } = useEntityImport(passedApiClient);
  const isMobile = useMobileLayout('(max-width: 768px)');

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
      if (typeof window !== 'undefined') window.location.hash = '#/contacts-organisations' + (location.search || '');
      try { if (navigate) navigate('/contacts-organisations' + (location.search || '')); } catch {}
    }
  };

  const [importFile, setImportFile] = useState<File | null>(null);
  const [isImportValidating, setIsImportValidating] = useState(false);
  const [importResponse, setImportResponse] = useState<any | null>(null);
  const [importErrorMsg, setImportErrorMsg] = useState<string>('');
  const [activeJobId, setActiveJobId] = useState<string>('');
  const [importStrategy, setImportStrategy] = useState<'PARTIAL' | 'ALL_OR_NOTHING'>('PARTIAL');
  const [importProgress, setImportProgress] = useState<{
    processed: number;
    total: number;
    status: string;
    errors_count: number;
    error_sheet_link: string;
  }>({ processed: 0, total: 0, status: 'idle', errors_count: 0, error_sheet_link: '' });
  const [historyJobs, setHistoryJobs] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);
  const [selectedSheetFilter, setSelectedSheetFilter] = useState<string>('all');
  const [errorSearchQuery, setErrorSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'errors' | 'duplicates' | 'preview' | 'history'>('errors');
  const [parsedDataSummary, setParsedDataSummary] = useState<ParsedOrganisationsSummary>({
    organisations: [],
    contacts: [],
    addresses: [],
  });

  const fetchImportHistory = async () => {
    setLoadingHistory(true);
    try {
      const data = await loadImportHistory();
      if (Array.isArray(data)) {
        setHistoryJobs(data.filter((j: any) => !j.entity_type || j.entity_type.toLowerCase().includes('org') || j.entity_type.toLowerCase().includes('contact')));
      }
    } catch {} finally { setLoadingHistory(false); }
  };

  useEffect(() => { fetchImportHistory(); }, []);

  useEffect(() => {
    if (!activeJobId) return;
    return registerNotificationConsumer('*', (notification: any) => {
      if (notification && (notification.type === 'import_status' || notification.type === 'silent_sync')) {
        try {
          const metadata = typeof notification.metadata === 'string' ? JSON.parse(notification.metadata) : notification.metadata;
          if (metadata && metadata.job_id === activeJobId) {
            setImportProgress({
              processed: metadata.processed || 0,
              total: metadata.total || 0,
              status: metadata.status || 'processing',
              errors_count: metadata.errors_count || 0,
              error_sheet_link: metadata.error_sheet_link || '',
            });
            if (metadata.status === 'success' || metadata.status === 'completed') {
              showToast('Async import completed successfully!', 'success'); fetchImportHistory();
              if (onImportComplete) onImportComplete();
            } else if (metadata.status === 'partial') {
              showToast(`Async import finished with ${metadata.errors_count || 0} failed rows.`, 'warning'); fetchImportHistory();
            } else if (metadata.status === 'failed') {
              showToast('Import job failed or was rolled back.', 'error'); fetchImportHistory();
            }
          }
        } catch {}
      }
    });
  }, [activeJobId]);

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    setImportFile(file); setImportResponse(null); setImportErrorMsg(''); setActiveStep(1);
  };

  const executeValidation = async (parsedData: ParsedOrganisationsSummary) => {
    setIsImportValidating(true); setImportErrorMsg('');
    try {
      const payload = { entity_type: 'organisations', payload: { Organisations: parsedData.organisations, Contacts: parsedData.contacts, Addresses: parsedData.addresses } };
      let data: any = null;
      try { data = await runValidateImport(payload); }
      catch (backendErr: any) { if (backendErr.response?.data) data = backendErr.response.data.data || backendErr.response.data; }

      let errorsList: any[] = [];
      if (Array.isArray(data)) {
        errorsList = data.map((e: any) => ({ sheet_name: e.sheet || e.sheet_name || 'Organisations', row_index: e.row_num || e.row_index || 2, field: e.col_name || e.field || '', message: e.message || 'Validation error', value: e.col_val || e.value || '' }));
      } else if (data && Array.isArray(data.errors)) errorsList = data.errors;
      else if (data && Array.isArray(data.validation_errors)) errorsList = data.validation_errors;
      if (!data) errorsList = runOrganisationFallbackChecks(parsedData);

      setImportResponse({ status: 'success', errors: errorsList, summary: { organisations: parsedData.organisations.length, contacts: parsedData.contacts.length, addresses: parsedData.addresses.length } });
      setActiveStep(2);
      if (errorsList.length > 0) { setActiveTab('errors'); showToast(`Parsed spreadsheet with ${errorsList.length} validation blocker(s).`, 'error'); }
      else { setActiveTab('duplicates'); showToast('All rows passed dry-run validation!', 'success'); }
    } catch (err: any) {
      setImportErrorMsg(err.response?.data?.message || err.message || 'Validation request failed');
      showToast('Validation failed. Please check spreadsheet format.', 'error');
    } finally { setIsImportValidating(false); }
  };

  const handleValidateImport = async () => {
    if (!importFile) return;
    setIsImportValidating(true);
    try {
      const parsedData = await parseOrganisationExcelSheets(importFile);
      setParsedDataSummary(parsedData);
      await executeValidation(parsedData);
    } catch (err: any) {
      setImportErrorMsg('Failed to parse Excel file: ' + err.message);
      showToast('Error reading Excel spreadsheet.', 'error');
      setIsImportValidating(false);
    }
  };

  const handleDownloadInvalidRowsOnly = async () => {
    if (!importResponse?.errors || importResponse.errors.length === 0) { showToast('No invalid rows to export.', 'info'); return; }
    try {
      const exported = await exportOrganisationsInvalidWorkbook(importResponse.errors, parsedDataSummary);
      if (!exported) showToast('No error rows found to write.', 'warning');
      else showToast('Successfully exported invalid rows report!', 'success');
    } catch (err: any) { showToast('Failed to export invalid rows: ' + err.message, 'error'); }
  };

  const handleCommitImport = async () => {
    if (importStrategy === 'ALL_OR_NOTHING' && importResponse?.errors && importResponse.errors.length > 0) {
      showToast('Cannot commit in All-or-Nothing mode while validation errors exist.', 'error');
      return;
    }
    setIsImportValidating(true);
    try {
      const totalRows = (parsedDataSummary.organisations?.length || 0) + (parsedDataSummary.contacts?.length || 0) + (parsedDataSummary.addresses?.length || 0);
      const XLSX = await import('xlsx');
      const wb = XLSX.utils.book_new();
      if (parsedDataSummary.organisations.length > 0) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(parsedDataSummary.organisations), 'Organisations');
      if (parsedDataSummary.contacts.length > 0) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(parsedDataSummary.contacts), 'Contacts');
      if (parsedDataSummary.addresses.length > 0) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(parsedDataSummary.addresses), 'Addresses');
      const excelBlob = new Blob([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const formData = new FormData();
      formData.append('file', excelBlob, importFile?.name || 'organisations_import.xlsx');
      formData.append('entity_type', 'organisations');
      formData.append('strategy', importStrategy);

      const data = await runUploadImport(formData);
      if (data?.job_id) {
        setActiveJobId(data.job_id);
        setImportProgress({ processed: 0, total: totalRows, status: 'processing', errors_count: 0, error_sheet_link: '' });
      }
      setImportResponse(data || { status: 'processing' }); setActiveStep(3);
      showToast('Import job dispatched to background worker!', 'info'); fetchImportHistory();
    } catch {
      try {
        const data = await runCommitImport({ entity_type: 'organisations', payload: { Organisations: parsedDataSummary.organisations, Contacts: parsedDataSummary.contacts, Addresses: parsedDataSummary.addresses } });
        setImportResponse(data || { status: 'success' }); setActiveStep(3);
        showToast('Successfully imported organisations and contacts in bulk!', 'success'); fetchImportHistory();
        if (onImportComplete) onImportComplete();
      } catch (fallbackErr: any) {
        const errMsg = fallbackErr.response?.data?.message || fallbackErr.message || 'Bulk import execution failed';
        showToast(errMsg, 'error'); setImportErrorMsg(errMsg);
      }
    } finally { setIsImportValidating(false); }
  };

  const duplicateRecords = useMemo(() => computeDuplicateOrganisationRecords(parsedDataSummary, importResponse), [parsedDataSummary, importResponse]);

  const handleDeduplicateKeepFirst = async () => {
    if (duplicateRecords.length === 0) return;
    const delOrg = new Set<number>(); const delCnt = new Set<number>(); const delAddr = new Set<number>();
    duplicateRecords.forEach((dup) => {
      if (dup.sheet_name === 'Organisations') delOrg.add(dup.array_index);
      if (dup.sheet_name === 'Contacts') delCnt.add(dup.array_index);
      if (dup.sheet_name === 'Addresses') delAddr.add(dup.array_index);
    });
    const cleanedData = { organisations: parsedDataSummary.organisations.filter((_, idx) => !delOrg.has(idx)), contacts: parsedDataSummary.contacts.filter((_, idx) => !delCnt.has(idx)), addresses: parsedDataSummary.addresses.filter((_, idx) => !delAddr.has(idx)) };
    setParsedDataSummary(cleanedData);
    showToast(`Deduplicated ${duplicateRecords.length} repeated record(s). Retained first entry. Re-validating...`, 'info');
    await executeValidation(cleanedData);
  };

  const handleRemoveSingleDuplicateRow = async (dup: DuplicateRecordItem) => {
    const cleanedData = {
      organisations: dup.sheet_name === 'Organisations' ? parsedDataSummary.organisations.filter((_, i) => i !== dup.array_index) : [...parsedDataSummary.organisations],
      contacts: dup.sheet_name === 'Contacts' ? parsedDataSummary.contacts.filter((_, i) => i !== dup.array_index) : [...parsedDataSummary.contacts],
      addresses: dup.sheet_name === 'Addresses' ? parsedDataSummary.addresses.filter((_, i) => i !== dup.array_index) : [...parsedDataSummary.addresses],
    };
    setParsedDataSummary(cleanedData);
    showToast(`Removed duplicate row #${dup.duplicate_row_index} (${dup.value}). Re-validating...`, 'info');
    await executeValidation(cleanedData);
  };

  const handleRemoveSingleInvalidRow = async (err: any) => {
    const sheet = getErrorSheetName(err).toLowerCase();
    const rIdx = getErrorRowIndex(err);
    if (!rIdx) return;
    const arrayIdx = rIdx >= 2 ? rIdx - 2 : rIdx >= 1 ? rIdx - 1 : 0;
    const cleanedData = {
      organisations: sheet.includes('org') ? parsedDataSummary.organisations.filter((_, i) => i !== arrayIdx) : [...parsedDataSummary.organisations],
      contacts: sheet.includes('contact') ? parsedDataSummary.contacts.filter((_, i) => i !== arrayIdx) : [...parsedDataSummary.contacts],
      addresses: sheet.includes('address') || sheet.includes('addr') ? parsedDataSummary.addresses.filter((_, i) => i !== arrayIdx) : [...parsedDataSummary.addresses],
    };
    setParsedDataSummary(cleanedData);
    showToast(`Removed row #${rIdx} from ${getErrorSheetName(err)}. Re-validating...`, 'info');
    await executeValidation(cleanedData);
  };

  const handlePurgeAllInvalidRows = async () => {
    if (!importResponse?.errors || importResponse.errors.length === 0) return;
    const delOrg = new Set<number>(); const delCnt = new Set<number>(); const delAddr = new Set<number>();
    importResponse.errors.forEach((err: any) => {
      const sheet = getErrorSheetName(err).toLowerCase();
      const rIdx = getErrorRowIndex(err);
      if (!rIdx) return;
      const arrayIdx = rIdx >= 2 ? rIdx - 2 : rIdx >= 1 ? rIdx - 1 : 0;
      if (sheet.includes('org')) delOrg.add(arrayIdx);
      else if (sheet.includes('contact')) delCnt.add(arrayIdx);
      else if (sheet.includes('address') || sheet.includes('addr')) delAddr.add(arrayIdx);
    });
    const cleanedData = { organisations: parsedDataSummary.organisations.filter((_, i) => !delOrg.has(i)), contacts: parsedDataSummary.contacts.filter((_, i) => !delCnt.has(i)), addresses: parsedDataSummary.addresses.filter((_, i) => !delAddr.has(i)) };
    setParsedDataSummary(cleanedData);
    showToast(`Purged ${delOrg.size + delCnt.size + delAddr.size} invalid row(s) from dataset. Re-validating...`, 'info');
    await executeValidation(cleanedData);
  };

  const handleDownloadSampleTemplate = async () => { await exportOrganisationsSampleWorkbook(); showToast('Sample import template downloaded', 'success'); };
  const handleDownloadCleanedExcel = async () => { await exportOrganisationsCleanedWorkbook(parsedDataSummary); showToast('Cleaned dataset exported to Excel', 'success'); };
  const handleDownloadErrorReport = async () => {
    if (!importResponse?.errors) return;
    const XLSX = await import('xlsx');
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(importResponse.errors), 'Validation Errors');
    XLSX.writeFile(wb, `Import_Validation_Errors_${Date.now()}.xlsx`);
    showToast('Validation error report downloaded', 'info');
  };
  const handleReset = () => { setImportFile(null); setImportResponse(null); setImportErrorMsg(''); setActiveStep(1); };

  const filteredErrors = useMemo(() => {
    if (!importResponse?.errors) return [];
    return importResponse.errors.map((err: any) => {
      const sheetName = getErrorSheetName(err);
      const rowIdx = err.row_index ?? err.RowIndex ?? 0;
      let rowData = err.row_data || err.RowData || null;
      if (!rowData && rowIdx >= 2) {
        const arrIdx = rowIdx - 2;
        const sheetLower = sheetName.toLowerCase();
        if (sheetLower.includes('contact')) rowData = parsedDataSummary.contacts[arrIdx];
        else if (sheetLower.includes('addr')) rowData = parsedDataSummary.addresses[arrIdx];
        else rowData = parsedDataSummary.organisations[arrIdx];
      }
      return { ...err, row_data: rowData };
    }).filter((err: any) => {
      const sheetName = getErrorSheetName(err).toLowerCase();
      const targetFilter = selectedSheetFilter.toLowerCase().replace(/s$/, '');
      const matchesSheet = selectedSheetFilter === 'all' || sheetName.includes(targetFilter);
      const search = errorSearchQuery.trim().toLowerCase();
      return matchesSheet && (!search || String(err.field || err.Field || '').toLowerCase().includes(search) || String(err.message || err.Message || '').toLowerCase().includes(search) || String(err.value || err.Value || '').toLowerCase().includes(search) || sheetName.includes(search));
    });
  }, [importResponse, selectedSheetFilter, errorSearchQuery, parsedDataSummary]);

  return {
    isMobile,
    commonProps: {
      onGoBack: handleGoBack, onClose, importFile, setImportFile, isImportValidating, importResponse, importErrorMsg,
      activeStep, setActiveStep, selectedSheetFilter, setSelectedSheetFilter, errorSearchQuery, setErrorSearchQuery,
      activeTab, setActiveTab, parsedDataSummary, duplicateRecords, filteredErrors, historyJobs, loadingHistory,
      onRefreshHistory: fetchImportHistory, importStrategy, setImportStrategy, importProgress, handleFileChange,
      handleValidateImport, handleCommitImport, handlePurgeAllInvalidRows, handleRemoveSingleInvalidRow,
      handleDeduplicateKeepFirst, handleRemoveSingleDuplicateRow, handleDownloadSampleTemplate, handleDownloadErrorReport,
      handleDownloadCleanedExcel, handleDownloadInvalidRowsOnly, handleReset,
    },
  };
}
