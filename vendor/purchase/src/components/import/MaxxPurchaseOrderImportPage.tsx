import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { apiClient as defaultApiClient, useToast as defaultUseToast } from '@geeksman/core-ui';
import { MaxxPurchaseOrderImportPageDesktop } from './MaxxPurchaseOrderImportPage.desktop';
import { MaxxPurchaseOrderImportPageMobile } from './MaxxPurchaseOrderImportPage.mobile';
import { DuplicatePOItem, ImportJobLog } from './MaxxPurchaseOrderImportTables';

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
    if (media.matches !== matches) {
      setMatches(media.matches);
    }
    const listener = () => setMatches(media.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [matches, query]);

  return matches;
};

export const MaxxPurchaseOrderImportPage: React.FC<MaxxPurchaseOrderImportPageProps> = ({
  onBack,
  onClose,
  apiClient: passedApiClient,
  showToast: passedShowToast,
  onImportComplete,
}) => {
  const client = passedApiClient || defaultApiClient;
  const isMobile = useMobileLayout('(max-width: 768px)');

  // Dynamic hooks resolution for fallback
  const getCoreUiHooks = () => {
    try {
      const core = require('@geeksman/core-ui');
      return {
        useNavigate: core.useNavigate,
        useLocation: core.useLocation,
        useToast: core.useToast,
      };
    } catch {
      return {};
    }
  };

  const coreHooks = getCoreUiHooks();
  let navigate: any = () => {};
  let location: any = { search: '' };
  let showToast: (msg: string, type?: 'success' | 'error' | 'info' | 'warning') => void = passedShowToast || (() => {});

  try {
    if (coreHooks.useNavigate) navigate = coreHooks.useNavigate();
    if (coreHooks.useLocation) location = coreHooks.useLocation();
    if (!passedShowToast && coreHooks.useToast) {
      const toast = coreHooks.useToast();
      showToast = toast.showToast || toast;
    }
  } catch {
    // Fallback
  }

  const handleGoBack = () => {
    if (onBack) {
      onBack();
    } else if (onClose) {
      onClose();
    } else {
      if (typeof window !== 'undefined') {
        window.location.hash = '#/purchase-orders' + (location.search || '');
      }
      try {
        if (navigate) navigate('/purchase-orders' + (location.search || ''));
      } catch {
        // Router fallback
      }
    }
  };

  const [importFile, setImportFile] = useState<File | null>(null);
  const [isImportValidating, setIsImportValidating] = useState(false);
  const [importResponse, setImportResponse] = useState<any | null>(null);
  const [importErrorMsg, setImportErrorMsg] = useState<string>('');

  // Async Job & Strategy Tracking
  const [uploadId, setUploadId] = useState<string>('');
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

  // Workspace UI states
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);
  const [selectedSheetFilter, setSelectedSheetFilter] = useState<string>('all');
  const [errorSearchQuery, setErrorSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'errors' | 'duplicates' | 'preview' | 'history'>('errors');
  const [parsedDataSummary, setParsedDataSummary] = useState<{
    orders: any[];
    items: any[];
  }>({ orders: [], items: [] });
  const [duplicateRecords, setDuplicateRecords] = useState<DuplicatePOItem[]>([]);
  const [cleanXlsxFile, setCleanXlsxFile] = useState<File | null>(null);

  const resolveApiUrl = (path: string) => {
    let base = (window as any).__ENV__?.REACT_APP_API_URL || client.defaults?.baseURL || '/api/v1';
    const cleanBase = base.replace(/\/+$/, '');
    const cleanPath = path.startsWith('/') ? path : '/' + path;
    return cleanBase + cleanPath;
  };

  const fetchImportHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = client 
        ? await client.get('/import/history')
        : await fetch(resolveApiUrl('/import/history')).then(r => r.json());
      const data = res.data?.data || res.data || res;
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

  // SSE Listener for real-time progress
  useEffect(() => {
    const handleNotification = (e: any) => {
      const payload = e.detail;
      if (payload && (payload.type === 'import_status' || payload.type === 'import_progress')) {
        const data = payload.data || payload;
        if (data.entity_type && !String(data.entity_type).toLowerCase().includes('purchase')) {
          return;
        }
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

    window.addEventListener('notification_received', handleNotification);
    return () => window.removeEventListener('notification_received', handleNotification);
  }, [onImportComplete]);

  // Handle File Input Selection
  const handleFileChange = (file: File | null) => {
    setImportFile(file);
    setImportErrorMsg('');
    setImportResponse(null);
    setParsedDataSummary({ orders: [], items: [] });
    setDuplicateRecords([]);
  };

  // Discard title row 1 helper and extract rows with headers from an Excel sheet
  const parseSheetWithBannerDetection = (sheet: XLSX.WorkSheet): any[] => {
    const rawMatrix: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
    if (!rawMatrix || rawMatrix.length === 0) return [];

    let headerRowIdx = 0;
    if (rawMatrix.length > 1) {
      const firstRowNonEmpty = (rawMatrix[0] || []).filter(c => String(c).trim() !== '').length;
      const secondRowNonEmpty = (rawMatrix[1] || []).filter(c => String(c).trim() !== '').length;

      // If row 0 has very few non-empty cells (<= 2) and row 1 has significantly more (>= 3 and > firstRowNonEmpty),
      // row 0 is a title/metadata banner row, and row 1 contains actual column headers.
      if (firstRowNonEmpty <= 2 && secondRowNonEmpty >= 3 && secondRowNonEmpty > firstRowNonEmpty) {
        headerRowIdx = 1;
      }
    }

    const headers = (rawMatrix[headerRowIdx] || []).map(h => String(h).trim());
    const resultRows: any[] = [];

    for (let rIdx = headerRowIdx + 1; rIdx < rawMatrix.length; rIdx++) {
      const row = rawMatrix[rIdx] || [];
      const rowObj: Record<string, any> = {};
      let hasData = false;

      for (let cIdx = 0; cIdx < headers.length; cIdx++) {
        const colHeader = headers[cIdx];
        if (!colHeader) continue;
        const val = row[cIdx] !== undefined ? String(row[cIdx]).trim() : '';
        if (val !== '') hasData = true;
        rowObj[colHeader] = val;
      }

      if (hasData) {
        resultRows.push(rowObj);
      }
    }

    return resultRows;
  };

  // Helper to extract a value by possible key aliases
  const getCol = (row: any, ...aliases: string[]): string => {
    if (!row) return '';
    for (const a of aliases) {
      if (row[a] !== undefined && row[a] !== null) {
        const str = String(row[a]).trim();
        if (str !== '') return str;
      }
    }
    // Case-insensitive fallback
    for (const a of aliases) {
      const cleanA = a.toLowerCase().replace(/[^a-z0-9]/g, '');
      for (const k of Object.keys(row)) {
        const cleanK = k.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (cleanA === cleanK && row[k] !== undefined && row[k] !== null) {
          const str = String(row[k]).trim();
          if (str !== '') return str;
        }
      }
    }
    return '';
  };

  // Parse Excel File (Multi-sheet or Flat)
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
              const y = raw.getFullYear();
              const m = String(raw.getMonth() + 1).padStart(2, '0');
              const d = String(raw.getDate()).padStart(2, '0');
              return `${y}-${m}-${d}`;
            }
            const str = String(raw).trim();
            const parsedD = new Date(str);
            if (!isNaN(parsedD.getTime())) {
              const y = parsedD.getFullYear();
              const m = String(parsedD.getMonth() + 1).padStart(2, '0');
              const d = String(parsedD.getDate()).padStart(2, '0');
              return `${y}-${m}-${d}`;
            }
            return str;
          };

          let ordersSheet: any[] = [];
          let itemsSheet: any[] = [];

          wb.SheetNames.forEach((sName) => {
            const sLower = sName.toLowerCase();
            const rows = parseSheetWithBannerDetection(wb.Sheets[sName]);
            if (sLower.includes('purchaseorder') || sLower.includes('order') || sLower.includes('po')) {
              if (!sLower.includes('item') && !sLower.includes('line')) {
                ordersSheet = rows;
              }
            }
            if (sLower.includes('item') || sLower.includes('line')) {
              itemsSheet = rows;
            }
          });

          // Case A: Dedicated multi-sheet
          if (ordersSheet.length > 0 && itemsSheet.length > 0) {
            return resolve({ orders: ordersSheet, items: itemsSheet });
          }

          // Case B: Single sheet or flat export (e.g. MaxxERP purchase register)
          const allRows: any[] = ordersSheet.length > 0 ? ordersSheet : parseSheetWithBannerDetection(wb.Sheets[wb.SheetNames[0]]);
          const poMap: Record<string, any> = {};
          const poOrder: string[] = [];
          const lines: any[] = [];

          let currentPONum = '';
          allRows.forEach((r, idx) => {
            const prodName = getCol(r, 'ProductName', 'product_name', 'Product', 'Item', 'item_name', 'Description');
            const suppName = getCol(r, 'SupplierName', 'supplier_name', 'AccountName', 'account_name', 'Supplier', 'Vendor');

            // Skip completely empty product or total summary rows (e.g. register grand total row)
            if (!prodName || prodName.trim() === '' || prodName.toLowerCase().includes('total') || suppName.toLowerCase().includes('total')) {
              return;
            }

            const poNum = getCol(r, 'PONumber', 'po_number', 'RefNo', 'ref_no', 'DocNo', 'doc_no', 'OrderNo', 'po_no');
            if (poNum) {
              currentPONum = poNum;
            }

            const activePO = poNum || currentPONum;
            if (!activePO) return;

            const docNo = getCol(r, 'DocNo', 'doc_no');
            const remarks = getCol(r, 'Notes', 'notes', 'Remarks', 'remarks');
            const notes = remarks || (docNo ? `Maxx Doc No: ${docNo}` : '');

            if (!poMap[activePO]) {
              poMap[activePO] = {
                PONumber: activePO,
                SupplierName: suppName || 'Default Supplier',
                PODate: formatDate(getCol(r, 'PODate', 'po_date', 'OrderDate', 'order_date', 'Date', 'VouDate', 'vou_date')),
                Status: getCol(r, 'Status', 'status') || 'DRAFT',
                Currency: getCol(r, 'Currency', 'currency') || 'INR',
                Notes: notes,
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
              const parts = extractedSku.split('/');
              const lastPart = parts[parts.length - 1].trim();
              if (lastPart) extractedSku = lastPart;
            }

            lines.push({
              RefNo: activePO,
              PONumber: activePO,
              AccountName: suppName || poMap[activePO]?.SupplierName || 'Default Supplier',
              SupplierName: suppName || poMap[activePO]?.SupplierName || 'Default Supplier',
              VouDate: poMap[activePO]?.PODate || '',
              DocNo: docNo || '',
              ProductName: prodName,
              CleanName: prodName,
              SKUCode: extractedSku,
              SKU: extractedSku,
              Packing: getCol(r, 'Packing', 'packing', 'Unit', 'unit'),
              Quantity: Number(qty) || 1,
              Qty: Number(qty) || 1,
              Rate: Number(rate) || 0,
              TaxRate: Number(taxRate) || 0,
              Amount: Number(amount) || (Number(qty) * Number(rate)),
              HSNCode: getCol(r, 'HSNCode', 'hsn_code', 'HSN', 'hsn'),
            });
          });

          const orders = poOrder.map(num => poMap[num]);

          // Build clean normalized .xlsx in memory for seamless backend Excelize ingestion
          let cleanFile: File | undefined;
          try {
            const cleanWb = XLSX.utils.book_new();
            const wsLines = XLSX.utils.json_to_sheet(lines);
            XLSX.utils.book_append_sheet(cleanWb, wsLines, 'PurchaseOrders');
            const wbout = XLSX.write(cleanWb, { bookType: 'xlsx', type: 'array' });
            cleanFile = new File([wbout], (file.name.replace(/\.[^/.]+$/, '') || 'purchase_orders') + '.xlsx', {
              type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            });
          } catch (e) {
            console.warn('Failed to build normalized .xlsx workbook in memory', e);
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

  // Step 1 ➔ Step 2: Validate Data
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

      // Find duplicate PO numbers in sheet
      const seenPOs = new Map<string, number>();
      const dups: DuplicatePOItem[] = [];

      parsed.orders.forEach((po, idx) => {
        const poNum = getCol(po, 'PONumber', 'po_number', 'RefNo', 'ref_no', 'DocNo', 'doc_no', 'OrderNo');
        if (poNum) {
          if (seenPOs.has(poNum)) {
            dups.push({
              id: `${poNum}-${idx}`,
              sheet_name: 'PurchaseOrders',
              field: 'PONumber',
              value: poNum,
              first_row_index: (seenPOs.get(poNum) || 0) + 2,
              duplicate_row_index: idx + 2,
              array_index: idx,
            });
          } else {
            seenPOs.set(poNum, idx);
          }
        }
      });
      setDuplicateRecords(dups);

      // Call Backend /import/validate
      const payload = {
        dry_run: true,
        entity_type: 'maxx_purchase_orders',
        payload: {
          PurchaseOrders: parsed.items,
        },
        PurchaseOrders: parsed.items,
      };

      const res = client 
        ? await client.post('/import/validate', payload)
        : await fetch(resolveApiUrl('/import/validate'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          }).then(r => r.json());

      const data = res.data?.data || res.data || res;
      setImportResponse(data);
      setActiveStep(2);
      setActiveTab(data.errors && data.errors.length > 0 ? 'errors' : 'preview');
    } catch (err: any) {
      console.error('Validation error:', err);
      const errMsg = err.response?.data?.error?.message || err.response?.data?.message || err.message || 'Validation request failed.';
      setImportErrorMsg(errMsg);
    } finally {
      setIsImportValidating(false);
    }
  };

  // Polls background job status until completed
  const pollJobProgress = (jobId: string, initialTotal: number) => {
    let attempts = 0;
    const interval = setInterval(async () => {
      attempts++;
      try {
        const pRes = client
          ? await client.get(`/import/jobs/${jobId}/progress`)
          : await fetch(resolveApiUrl(`/import/jobs/${jobId}/progress`)).then(r => r.json());
        const pData = pRes.data?.data || pRes.data;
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
            } else if (status === 'failed') {
              showToast('Import failed.', 'error');
            }
          }
        }
      } catch (err) {
        console.warn('Job progress poll failed:', err);
        if (attempts > 30) {
          clearInterval(interval);
          setIsImportValidating(false);
        }
      }
    }, 1500);
  };

  // Step 2 ➔ Step 3: Commit / Upload
  const handleCommitImport = async () => {
    if (!importFile) return;

    setIsImportValidating(true);
    setActiveStep(3);
    const totalOrders = parsedDataSummary.orders.length;
    setImportProgress({
      processed: 0,
      total: totalOrders,
      status: 'processing',
      errors_count: 0,
      error_sheet_link: '',
    });

    // Upload via multipart /import/upload with progress polling
    try {
      const formData = new FormData();
      formData.append('file', cleanXlsxFile || importFile);
      formData.append('entity_type', 'maxx_purchase_orders');
      formData.append('strategy', importStrategy);

      const res = client
        ? await client.post('/import/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          })
        : await fetch(resolveApiUrl('/import/upload'), {
            method: 'POST',
            body: formData,
          }).then(r => r.json());

      const data = res.data?.data || res.data || res;
      if (data.job_id) {
        setActiveJobId(data.job_id);
        pollJobProgress(data.job_id, totalOrders);
      } else {
        setImportProgress({
          processed: data.imported_rows ?? totalOrders,
          total: data.total_rows ?? totalOrders,
          status: data.status || 'success',
          errors_count: data.failed_rows ?? 0,
          error_sheet_link: data.error_sheet_link || '',
        });
        setIsImportValidating(false);
        if (data.status === 'success' || data.status === 'completed') {
          showToast('Purchase Orders import finished successfully!', 'success');
          if (onImportComplete) onImportComplete();
        }
        fetchImportHistory();
      }
    } catch (err: any) {
      console.error('Import upload error:', err);
      showToast(err?.message || 'Failed to dispatch import job.', 'error');
      setImportProgress(prev => ({
        ...prev,
        status: 'failed',
        errors_count: prev.errors_count || 1,
      }));
      setIsImportValidating(false);
      showToast(err.response?.data?.message || err.message || 'Import failed.', 'error');
    }
  };

  // Deduplication & Invalid Row Purging
  const handlePurgeAllInvalidRows = () => {
    const errs = importResponse?.errors || [];
    const invalidPONumbers = new Set<string>();

    errs.forEach((e: any) => {
      const poNum = e.value || e.col_val || e.field_value;
      if (poNum) invalidPONumbers.add(String(poNum).trim());
    });

    const validOrders = parsedDataSummary.orders.filter(o => {
      const poNum = getCol(o, 'PONumber', 'po_number', 'RefNo', 'ref_no', 'DocNo');
      return !invalidPONumbers.has(poNum);
    });

    const validItems = parsedDataSummary.items.filter(i => {
      const poNum = getCol(i, 'PONumber', 'po_number', 'RefNo', 'ref_no', 'DocNo');
      return !invalidPONumbers.has(poNum);
    });

    setParsedDataSummary({ orders: validOrders, items: validItems });
    setImportResponse((prev: any) => ({ ...prev, errors: [] }));
    showToast(`Purged invalid records. ${validOrders.length} valid POs ready.`, 'info');
  };

  const handleRemoveSingleInvalidRow = (err: any) => {
    const rowNum = err.row_index || err.row_num || 2;
    const arrayIdx = rowNum - 2;

    const isItemSheet = String(err.sheet_name || err.sheet || '').toLowerCase().includes('item');
    if (isItemSheet) {
      const newItems = [...parsedDataSummary.items];
      if (arrayIdx >= 0 && arrayIdx < newItems.length) {
        newItems.splice(arrayIdx, 1);
        setParsedDataSummary(prev => ({ ...prev, items: newItems }));
      }
    } else {
      const newOrders = [...parsedDataSummary.orders];
      if (arrayIdx >= 0 && arrayIdx < newOrders.length) {
        newOrders.splice(arrayIdx, 1);
        setParsedDataSummary(prev => ({ ...prev, orders: newOrders }));
      }
    }

    const newErrors = (importResponse?.errors || []).filter((e: any) => e !== err);
    setImportResponse((prev: any) => ({ ...prev, errors: newErrors }));
  };

  const handleDeduplicateKeepFirst = () => {
    const seen = new Set<string>();
    const uniqueOrders: any[] = [];

    parsedDataSummary.orders.forEach(o => {
      const poNum = getCol(o, 'PONumber', 'po_number', 'RefNo', 'ref_no', 'DocNo');
      if (!seen.has(poNum)) {
        seen.add(poNum);
        uniqueOrders.push(o);
      }
    });

    const uniqueItems = parsedDataSummary.items.filter(i => {
      const poNum = getCol(i, 'PONumber', 'po_number', 'RefNo', 'ref_no', 'DocNo');
      return seen.has(poNum);
    });

    setParsedDataSummary({ orders: uniqueOrders, items: uniqueItems });
    setDuplicateRecords([]);
    showToast('Deduplication complete. Kept first occurrence of each PO.', 'success');
  };

  const handleRemoveSingleDuplicateRow = (dup: DuplicatePOItem) => {
    const newOrders = [...parsedDataSummary.orders];
    if (dup.array_index >= 0 && dup.array_index < newOrders.length) {
      newOrders.splice(dup.array_index, 1);
      setParsedDataSummary(prev => ({ ...prev, orders: newOrders }));
    }
    setDuplicateRecords(prev => prev.filter(d => d.id !== dup.id));
  };

  // Sample Template Generator
  const handleDownloadSampleTemplate = () => {
    const wb = XLSX.utils.book_new();

    const sampleOrders = [
      {
        PONumber: 'PO-2026-001',
        SupplierName: 'ABC Pharmaceuticals Ltd',
        PODate: '01-04-2026',
        Status: 'DRAFT',
        Currency: 'INR',
        Notes: 'Urgent quarterly stock replenishment',
      },
      {
        PONumber: 'PO-2026-002',
        SupplierName: 'Global Healthcare Supplies',
        PODate: '02-04-2026',
        Status: 'DRAFT',
        Currency: 'INR',
        Notes: 'Net 30 payment terms',
      },
    ];

    const sampleItems = [
      {
        PONumber: 'PO-2026-001',
        ProductName: 'Paracetamol 500mg Tablets',
        SKU: 'MED-PARA-500',
        Quantity: 500,
        Rate: 2.50,
        TaxRate: 12,
        Amount: 1250.00,
        HSNCode: '300490',
      },
      {
        PONumber: 'PO-2026-001',
        ProductName: 'Amoxicillin 250mg Capsules',
        SKU: 'MED-AMOX-250',
        Quantity: 200,
        Rate: 4.80,
        TaxRate: 12,
        Amount: 960.00,
        HSNCode: '300410',
      },
      {
        PONumber: 'PO-2026-002',
        ProductName: 'Surgical Latex Gloves (Box of 100)',
        SKU: 'EQUIP-GLV-100',
        Quantity: 50,
        Rate: 180.00,
        TaxRate: 18,
        Amount: 9000.00,
        HSNCode: '401511',
      },
    ];

    const wsOrders = XLSX.utils.json_to_sheet(sampleOrders);
    const wsItems = XLSX.utils.json_to_sheet(sampleItems);

    XLSX.utils.book_append_sheet(wb, wsOrders, 'PurchaseOrders');
    XLSX.utils.book_append_sheet(wb, wsItems, 'Items');

    XLSX.writeFile(wb, 'purchase_orders_sample_template.xlsx');
  };

  const handleDownloadErrorReport = () => {
    const errs = importResponse?.errors || [];
    if (errs.length === 0) return;

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(errs);
    XLSX.utils.book_append_sheet(wb, ws, 'ValidationErrors');
    XLSX.writeFile(wb, 'purchase_orders_validation_errors.xlsx');
  };

  const handleDownloadInvalidRowsOnly = () => {
    const errs = importResponse?.errors || [];
    if (errs.length === 0) return;

    const invalidPONumbers = new Set<string>();
    errs.forEach((e: any) => {
      const poNum = e.value || e.col_val;
      if (poNum) invalidPONumbers.add(String(poNum).trim());
    });

    const invalidOrders = parsedDataSummary.orders.filter(o => {
      const poNum = getCol(o, 'PONumber', 'po_number', 'RefNo', 'ref_no', 'DocNo');
      return invalidPONumbers.has(poNum);
    });

    const invalidItems = parsedDataSummary.items.filter(i => {
      const poNum = getCol(i, 'PONumber', 'po_number', 'RefNo', 'ref_no', 'DocNo');
      return invalidPONumbers.has(poNum);
    });

    const wb = XLSX.utils.book_new();
    const wsOrders = XLSX.utils.json_to_sheet(invalidOrders);
    const wsItems = XLSX.utils.json_to_sheet(invalidItems);
    XLSX.utils.book_append_sheet(wb, wsOrders, 'PurchaseOrders');
    XLSX.utils.book_append_sheet(wb, wsItems, 'Items');
    XLSX.writeFile(wb, 'purchase_orders_invalid_rows.xlsx');
  };

  const handleDownloadCleanedExcel = () => {
    const wb = XLSX.utils.book_new();
    const wsOrders = XLSX.utils.json_to_sheet(parsedDataSummary.orders);
    const wsItems = XLSX.utils.json_to_sheet(parsedDataSummary.items);
    XLSX.utils.book_append_sheet(wb, wsOrders, 'PurchaseOrders');
    XLSX.utils.book_append_sheet(wb, wsItems, 'Items');
    XLSX.writeFile(wb, 'purchase_orders_cleaned_data.xlsx');
  };

  const handleReset = () => {
    setImportFile(null);
    setImportResponse(null);
    setImportErrorMsg('');
    setActiveStep(1);
    setParsedDataSummary({ orders: [], items: [] });
    setDuplicateRecords([]);
    setImportProgress({ processed: 0, total: 0, status: 'idle', errors_count: 0, error_sheet_link: '' });
  };

  // Filter errors by sheet and search query
  const filteredErrors = (importResponse?.errors || []).filter((err: any) => {
    if (selectedSheetFilter !== 'all') {
      const s = String(err.sheet_name || err.sheet || '').toLowerCase();
      if (selectedSheetFilter === 'purchaseorders' && !(s.includes('order') || s.includes('po'))) return false;
      if (selectedSheetFilter === 'items' && !(s.includes('item') || s.includes('line'))) return false;
    }
    if (errorSearchQuery.trim()) {
      const q = errorSearchQuery.toLowerCase();
      const msg = String(err.message || '').toLowerCase();
      const col = String(err.field || err.col_name || '').toLowerCase();
      const val = String(err.value || '').toLowerCase();
      return msg.includes(q) || col.includes(q) || val.includes(q);
    }
    return true;
  });

  const commonProps = {
    onGoBack: handleGoBack,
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
    onRefreshHistory: fetchImportHistory,
    onDownloadErrorSheet: (job: ImportJobLog) => {
      if (job.error_sheet_link) window.open(job.error_sheet_link, '_blank');
    },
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
  };

  if (isMobile) {
    return <MaxxPurchaseOrderImportPageMobile {...commonProps} />;
  }

  return <MaxxPurchaseOrderImportPageDesktop {...commonProps} />;
};

export const PurchaseOrderImportPage = MaxxPurchaseOrderImportPage;
export default MaxxPurchaseOrderImportPage;
