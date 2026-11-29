import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import * as XLSX from 'xlsx';
import {
  apiClient as defaultApiClient,
  registerNotificationConsumer,
  useImportService,
  useToast,
} from '@geeksman/core-ui';
import { DuplicatePOItem, ImportJobLog } from './MaxxPurchaseOrderImportTables';
import {
  getCol,
  parseSheetWithBannerDetection,
  downloadSamplePurchaseOrderTemplate,
  downloadPurchaseOrderErrorReport,
  downloadPurchaseOrderInvalidRows,
  downloadPurchaseOrderCleanedExcel,
} from './maxxPurchaseOrderImportHelpers';

export interface MaxxPurchaseOrderImportPageProps {
  onBack?: () => void;
  onClose?: () => void;
  apiClient?: any;
  showToast?: (msg: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
  onImportComplete?: () => void;
}
export type PurchaseOrderImportPageProps = MaxxPurchaseOrderImportPageProps;

const useMobileLayout = (query = '(max-width: 768px)') => {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false
  );

  useEffect(() => {
    const media = window.matchMedia(query);
    if (media.matches !== matches) setMatches(media.matches);
    const listener = () => setMatches(media.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [matches, query]);

  return matches;
};

export function useMaxxPurchaseOrderImport({
  onBack,
  onClose,
  apiClient: passedApiClient,
  showToast: passedShowToast,
  onImportComplete,
}: MaxxPurchaseOrderImportPageProps) {
  const client = passedApiClient || defaultApiClient;
  const {
    fetchImportHistory: coreFetchHistory,
    validateImport: coreValidateImport,
    uploadImport: coreUploadImport,
    fetchJobProgress: coreFetchJobProgress,
  } = useImportService(client);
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
      if (typeof window !== 'undefined') window.location.hash = '#/purchase-orders' + (location.search || '');
      try { if (navigate) navigate('/purchase-orders' + (location.search || '')); } catch {}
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
  const [historyJobs, setHistoryJobs] = useState<ImportJobLog[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);
  const [selectedSheetFilter, setSelectedSheetFilter] = useState<string>('all');
  const [errorSearchQuery, setErrorSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'errors' | 'duplicates' | 'preview' | 'history'>('errors');
  const [parsedDataSummary, setParsedDataSummary] = useState<{ orders: any[]; items: any[] }>({ orders: [], items: [] });
  const [duplicateRecords, setDuplicateRecords] = useState<DuplicatePOItem[]>([]);
  const [cleanXlsxFile, setCleanXlsxFile] = useState<File | null>(null);

  const fetchImportHistory = async () => {
    setLoadingHistory(true);
    try {
      const data = await coreFetchHistory();
      if (Array.isArray(data)) {
        setHistoryJobs(data.filter((j: any) =>
          String(j.entity_type || '').toLowerCase().includes('purchase') ||
          String(j.entity_type || '').toLowerCase().includes('po')
        ));
      }
    } catch (e) {
      console.warn('Failed to load import history:', e);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchImportHistory();
  }, []);

  useEffect(() => {
    const handleNotification = (payload: any) => {
      if (payload && (payload.type === 'import_status' || payload.type === 'import_progress')) {
        const data = payload.data || payload;
        if (data.entity_type && !String(data.entity_type).toLowerCase().includes('purchase')) return;
        setImportProgress({
          processed: data.processed ?? data.imported_rows ?? 0,
          total: data.total ?? data.total_rows ?? 0,
          status: data.status || 'processing',
          errors_count: data.failed_rows ?? data.errors_count ?? 0,
          error_sheet_link: data.error_sheet_link || '',
        });
        if (data.status === 'completed' || data.status === 'success') {
          showToast('Purchase Orders import finished successfully!', 'success');
          if (onImportComplete) onImportComplete();
          fetchImportHistory();
        } else if (data.status === 'failed') {
          showToast('Purchase Orders import encountered errors.', 'error');
          fetchImportHistory();
        }
      }
    };

    return registerNotificationConsumer('*', handleNotification);
  }, [onImportComplete]);

  const handleFileChange = (file: File | null) => {
    setImportFile(file);
    setImportErrorMsg('');
    setImportResponse(null);
    setParsedDataSummary({ orders: [], items: [] });
    setDuplicateRecords([]);
  };

  const parseExcelFile = async (file: File): Promise<{ orders: any[]; items: any[]; cleanFile?: File }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const buffer = e.target?.result;
          const wb = XLSX.read(buffer, { type: 'binary', cellDates: true });
          const formatDate = (raw: any): string => {
            if (!raw) return new Date().toISOString().split('T')[0];
            if (raw instanceof Date && !isNaN(raw.getTime())) {
              return `${raw.getFullYear()}-${String(raw.getMonth() + 1).padStart(2, '0')}-${String(raw.getDate()).padStart(2, '0')}`;
            }
            const str = String(raw).trim();
            const parsedD = new Date(str);
            if (!isNaN(parsedD.getTime())) {
              return `${parsedD.getFullYear()}-${String(parsedD.getMonth() + 1).padStart(2, '0')}-${String(parsedD.getDate()).padStart(2, '0')}`;
            }
            return str;
          };

          let ordersSheet: any[] = [];
          let itemsSheet: any[] = [];
          wb.SheetNames.forEach((sName) => {
            const sLower = sName.toLowerCase();
            const rows = parseSheetWithBannerDetection(wb.Sheets[sName]);
            if ((sLower.includes('purchaseorder') || sLower.includes('order') || sLower.includes('po')) && !sLower.includes('item') && !sLower.includes('line')) {
              ordersSheet = rows;
            }
            if (sLower.includes('item') || sLower.includes('line')) itemsSheet = rows;
          });

          if (ordersSheet.length > 0 && itemsSheet.length > 0) {
            return resolve({ orders: ordersSheet, items: itemsSheet });
          }

          const allRows: any[] = ordersSheet.length > 0 ? ordersSheet : parseSheetWithBannerDetection(wb.Sheets[wb.SheetNames[0]]);
          const poMap: Record<string, any> = {};
          const poOrder: string[] = [];
          const lines: any[] = [];
          let currentPONum = '';

          allRows.forEach((r) => {
            const prodName = getCol(r, 'ProductName', 'product_name', 'Product', 'Item', 'item_name', 'Description');
            const suppName = getCol(r, 'SupplierName', 'supplier_name', 'AccountName', 'account_name', 'Supplier', 'Vendor');
            if (!prodName || prodName.trim() === '' || prodName.toLowerCase().includes('total') || suppName.toLowerCase().includes('total')) return;

            const poNum = getCol(r, 'PONumber', 'po_number', 'RefNo', 'ref_no', 'DocNo', 'doc_no', 'OrderNo', 'po_no');
            if (poNum) currentPONum = poNum;
            const activePO = poNum || currentPONum;
            if (!activePO) return;

            const docNo = getCol(r, 'DocNo', 'doc_no');
            const remarks = getCol(r, 'Notes', 'notes', 'Remarks', 'remarks');
            if (!poMap[activePO]) {
              poMap[activePO] = {
                PONumber: activePO,
                SupplierName: suppName || 'Default Supplier',
                PODate: formatDate(getCol(r, 'PODate', 'po_date', 'OrderDate', 'order_date', 'Date', 'VouDate', 'vou_date')),
                Status: getCol(r, 'Status', 'status') || 'DRAFT',
                Currency: getCol(r, 'Currency', 'currency') || 'INR',
                Notes: remarks || (docNo ? `Maxx Doc No: ${docNo}` : ''),
              };
              poOrder.push(activePO);
            } else if (!poMap[activePO].SupplierName && suppName) {
              poMap[activePO].SupplierName = suppName;
            }

            const qty = getCol(r, 'Quantity', 'qty', 'OrderedQuantity') || '1';
            const rate = getCol(r, 'Rate', 'rate', 'UnitPrice', 'unit_price', 'CostRate', 'cost_rate', 'price') || '0';
            const taxRate = getCol(r, 'TaxRate', 'tax_rate', 'GST', 'Tax') || '0';
            const amount = getCol(r, 'Amount', 'amount', 'NetAmount', 'net_amount', 'Total', 'total') || (Number(qty) * Number(rate)).toString();
            const rawSku = getCol(r, 'SKU', 'sku', 'SKUCode', 'sku_code');
            let extractedSku = (rawSku && rawSku.trim()) || prodName;
            if (extractedSku.includes('/')) {
              const lastPart = extractedSku.split('/').pop()?.trim();
              if (lastPart) extractedSku = lastPart;
            }

            lines.push({
              RefNo: activePO, PONumber: activePO,
              AccountName: suppName || poMap[activePO]?.SupplierName || 'Default Supplier',
              SupplierName: suppName || poMap[activePO]?.SupplierName || 'Default Supplier',
              VouDate: poMap[activePO]?.PODate || '', DocNo: docNo || '',
              ProductName: prodName, CleanName: prodName, SKUCode: extractedSku, SKU: extractedSku,
              Packing: getCol(r, 'Packing', 'packing', 'Unit', 'unit'),
              Quantity: Number(qty) || 1, Qty: Number(qty) || 1, Rate: Number(rate) || 0,
              TaxRate: Number(taxRate) || 0, Amount: Number(amount) || (Number(qty) * Number(rate)),
              HSNCode: getCol(r, 'HSNCode', 'hsn_code', 'HSN', 'hsn'),
            });
          });

          const orders = poOrder.map(num => poMap[num]);
          let cleanFile: File | undefined;
          try {
            const cleanWb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(cleanWb, XLSX.utils.json_to_sheet(lines), 'PurchaseOrders');
            const wbout = XLSX.write(cleanWb, { bookType: 'xlsx', type: 'array' });
            cleanFile = new File([wbout], (file.name.replace(/\.[^/.]+$/, '') || 'purchase_orders') + '.xlsx', {
              type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            });
          } catch (err) {
            console.warn('Failed to build normalized .xlsx workbook in memory', err);
          }
          resolve({ orders, items: lines, cleanFile });
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = (err) => reject(err);
      reader.readAsBinaryString(file);
    });
  };

  const handleValidateImport = async () => {
    if (!importFile) {
      setImportErrorMsg('Please select an Excel (.xlsx/.xls) file to proceed.');
      return;
    }
    setIsImportValidating(true);
    setImportErrorMsg('');
    try {
      const parsed = await parseExcelFile(importFile);
      setParsedDataSummary(parsed);
      setCleanXlsxFile(parsed.cleanFile || null);

      const seenPOs = new Map<string, number>();
      const dups: DuplicatePOItem[] = [];
      parsed.orders.forEach((po, idx) => {
        const poNum = getCol(po, 'PONumber', 'po_number', 'RefNo', 'ref_no', 'DocNo', 'doc_no', 'OrderNo');
        if (poNum) {
          if (seenPOs.has(poNum)) {
            dups.push({ id: `${poNum}-${idx}`, sheet_name: 'PurchaseOrders', field: 'PONumber', value: poNum, first_row_index: (seenPOs.get(poNum) || 0) + 2, duplicate_row_index: idx + 2, array_index: idx });
          } else seenPOs.set(poNum, idx);
        }
      });
      setDuplicateRecords(dups);

      const data = await coreValidateImport({
        dry_run: true,
        entity_type: 'maxx_purchase_orders',
        payload: { PurchaseOrders: parsed.items },
        PurchaseOrders: parsed.items,
      });
      setImportResponse(data);
      setActiveStep(2);
      setActiveTab(data?.errors && data.errors.length > 0 ? 'errors' : 'preview');
    } catch (err: any) {
      console.error('Validation error:', err);
      setImportErrorMsg(err.response?.data?.error?.message || err.response?.data?.message || err.message || 'Validation request failed.');
    } finally {
      setIsImportValidating(false);
    }
  };

  const pollJobProgress = (jobId: string, initialTotal: number) => {
    let attempts = 0;
    const interval = setInterval(async () => {
      attempts++;
      try {
        const pData = await coreFetchJobProgress(jobId);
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
              showToast('Purchase Orders import finished successfully!', 'success');
              if (onImportComplete) onImportComplete();
              fetchImportHistory();
            } else if (status === 'partial') {
              showToast('Import finished with some errors.', 'warning');
              fetchImportHistory();
            } else if (status === 'failed') showToast('Import failed.', 'error');
          }
        }
      } catch (err) {
        console.warn('Job progress poll failed:', err);
        if (attempts > 30) { clearInterval(interval); setIsImportValidating(false); }
      }
    }, 1500);
  };

  const handleCommitImport = async () => {
    if (!importFile) return;
    setIsImportValidating(true);
    setActiveStep(3);
    const totalOrders = parsedDataSummary.orders.length;
    setImportProgress({ processed: 0, total: totalOrders, status: 'processing', errors_count: 0, error_sheet_link: '' });

    try {
      const formData = new FormData();
      formData.append('file', cleanXlsxFile || importFile);
      formData.append('entity_type', 'maxx_purchase_orders');
      formData.append('strategy', importStrategy);

      const data = await coreUploadImport(formData);
      if (data?.job_id) {
        setActiveJobId(data.job_id);
        pollJobProgress(data.job_id, totalOrders);
      } else {
        setImportProgress({
          processed: data?.imported_rows ?? totalOrders,
          total: data?.total_rows ?? totalOrders,
          status: data?.status || 'success',
          errors_count: data?.failed_rows ?? 0,
          error_sheet_link: data?.error_sheet_link || '',
        });
        setIsImportValidating(false);
        if (data?.status === 'success' || data?.status === 'completed') {
          showToast('Purchase Orders import finished successfully!', 'success');
          if (onImportComplete) onImportComplete();
        }
        fetchImportHistory();
      }
    } catch (err: any) {
      console.error('Import upload error:', err);
      setImportProgress(prev => ({ ...prev, status: 'failed', errors_count: prev.errors_count || 1 }));
      setIsImportValidating(false);
      showToast(err.response?.data?.message || err.message || 'Import failed.', 'error');
    }
  };

  const handlePurgeAllInvalidRows = () => {
    const errs = importResponse?.errors || [];
    const invalidPOs = new Set<string>(errs.map((e: any) => String(e.value || e.col_val || e.field_value || '').trim()).filter(Boolean));
    const validOrders = parsedDataSummary.orders.filter(o => !invalidPOs.has(getCol(o, 'PONumber', 'po_number', 'RefNo', 'ref_no', 'DocNo')));
    const validItems = parsedDataSummary.items.filter(i => !invalidPOs.has(getCol(i, 'PONumber', 'po_number', 'RefNo', 'ref_no', 'DocNo')));
    setParsedDataSummary({ orders: validOrders, items: validItems });
    setImportResponse((prev: any) => ({ ...prev, errors: [] }));
    showToast(`Purged invalid records. ${validOrders.length} valid POs ready.`, 'info');
  };

  const handleRemoveSingleInvalidRow = (err: any) => {
    const arrayIdx = (err.row_index || err.row_num || 2) - 2;
    const isItemSheet = String(err.sheet_name || err.sheet || '').toLowerCase().includes('item');
    if (isItemSheet) {
      const next = [...parsedDataSummary.items];
      if (arrayIdx >= 0 && arrayIdx < next.length) { next.splice(arrayIdx, 1); setParsedDataSummary(prev => ({ ...prev, items: next })); }
    } else {
      const next = [...parsedDataSummary.orders];
      if (arrayIdx >= 0 && arrayIdx < next.length) { next.splice(arrayIdx, 1); setParsedDataSummary(prev => ({ ...prev, orders: next })); }
    }
    setImportResponse((prev: any) => ({ ...prev, errors: (importResponse?.errors || []).filter((e: any) => e !== err) }));
  };

  const handleDeduplicateKeepFirst = () => {
    const seen = new Set<string>();
    const uniqueOrders: any[] = [];
    parsedDataSummary.orders.forEach(o => {
      const poNum = getCol(o, 'PONumber', 'po_number', 'RefNo', 'ref_no', 'DocNo');
      if (!seen.has(poNum)) { seen.add(poNum); uniqueOrders.push(o); }
    });
    const uniqueItems = parsedDataSummary.items.filter(i => seen.has(getCol(i, 'PONumber', 'po_number', 'RefNo', 'ref_no', 'DocNo')));
    setParsedDataSummary({ orders: uniqueOrders, items: uniqueItems });
    setDuplicateRecords([]);
    showToast('Deduplication complete. Kept first occurrence of each PO.', 'success');
  };

  const handleRemoveSingleDuplicateRow = (dup: DuplicatePOItem) => {
    const next = [...parsedDataSummary.orders];
    if (dup.array_index >= 0 && dup.array_index < next.length) {
      next.splice(dup.array_index, 1);
      setParsedDataSummary(prev => ({ ...prev, orders: next }));
    }
    setDuplicateRecords(prev => prev.filter(d => d.id !== dup.id));
  };

  const handleDownloadSampleTemplate = () => downloadSamplePurchaseOrderTemplate();

  const handleDownloadErrorReport = () => downloadPurchaseOrderErrorReport(importResponse?.errors || []);

  const handleDownloadInvalidRowsOnly = () =>
    downloadPurchaseOrderInvalidRows(importResponse?.errors || [], parsedDataSummary);

  const handleDownloadCleanedExcel = () => downloadPurchaseOrderCleanedExcel(parsedDataSummary);

  const handleReset = () => {
    setImportFile(null); setImportResponse(null); setImportErrorMsg(''); setActiveStep(1);
    setParsedDataSummary({ orders: [], items: [] }); setDuplicateRecords([]);
    setImportProgress({ processed: 0, total: 0, status: 'idle', errors_count: 0, error_sheet_link: '' });
  };

  const filteredErrors = (importResponse?.errors || []).filter((err: any) => {
    if (selectedSheetFilter !== 'all') {
      const s = String(err.sheet_name || err.sheet || '').toLowerCase();
      if (selectedSheetFilter === 'purchaseorders' && !(s.includes('order') || s.includes('po'))) return false;
      if (selectedSheetFilter === 'items' && !(s.includes('item') || s.includes('line'))) return false;
    }
    if (errorSearchQuery.trim()) {
      const q = errorSearchQuery.toLowerCase();
      return String(err.message || '').toLowerCase().includes(q) || String(err.field || err.col_name || '').toLowerCase().includes(q) || String(err.value || '').toLowerCase().includes(q);
    }
    return true;
  });

  return {
    isMobile,
    commonProps: {
      onGoBack: handleGoBack, onClose, importFile, setImportFile, isImportValidating, importResponse, importErrorMsg,
      activeStep, setActiveStep, selectedSheetFilter, setSelectedSheetFilter, errorSearchQuery, setErrorSearchQuery,
      activeTab, setActiveTab, parsedDataSummary, duplicateRecords, filteredErrors, historyJobs, loadingHistory,
      onRefreshHistory: fetchImportHistory,
      onDownloadErrorSheet: (job: ImportJobLog) => { if (job.error_sheet_link) window.open(job.error_sheet_link, '_blank'); },
      importStrategy, setImportStrategy, importProgress, handleFileChange, handleValidateImport, handleCommitImport,
      handlePurgeAllInvalidRows, handleRemoveSingleInvalidRow, handleDeduplicateKeepFirst, handleRemoveSingleDuplicateRow,
      handleDownloadSampleTemplate, handleDownloadErrorReport, handleDownloadCleanedExcel, handleDownloadInvalidRowsOnly, handleReset,
    },
  };
}
