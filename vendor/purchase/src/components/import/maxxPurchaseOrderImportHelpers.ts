import * as XLSX from 'xlsx';

export const getCol = (row: any, ...aliases: string[]): string => {
  if (!row) return '';
  for (const a of aliases) {
    if (row[a] !== undefined && row[a] !== null) {
      const str = String(row[a]).trim();
      if (str !== '') return str;
    }
  }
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

export const parseSheetWithBannerDetection = (sheet: XLSX.WorkSheet): any[] => {
  const rawMatrix: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
  if (!rawMatrix || rawMatrix.length === 0) return [];

  let headerRowIdx = 0;
  if (rawMatrix.length > 1) {
    const firstRowNonEmpty = (rawMatrix[0] || []).filter((c) => String(c).trim() !== '').length;
    const secondRowNonEmpty = (rawMatrix[1] || []).filter((c) => String(c).trim() !== '').length;
    if (firstRowNonEmpty <= 2 && secondRowNonEmpty >= 3 && secondRowNonEmpty > firstRowNonEmpty) {
      headerRowIdx = 1;
    }
  }

  const headers = (rawMatrix[headerRowIdx] || []).map((h) => String(h).trim());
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
    if (hasData) resultRows.push(rowObj);
  }
  return resultRows;
};

export const downloadSamplePurchaseOrderTemplate = () => {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([
    { PONumber: 'PO-2026-001', SupplierName: 'ABC Pharmaceuticals Ltd', PODate: '01-04-2026', Status: 'DRAFT', Currency: 'INR', Notes: 'Urgent quarterly stock replenishment' },
    { PONumber: 'PO-2026-002', SupplierName: 'Global Healthcare Supplies', PODate: '02-04-2026', Status: 'DRAFT', Currency: 'INR', Notes: 'Net 30 payment terms' },
  ]), 'PurchaseOrders');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([
    { PONumber: 'PO-2026-001', ProductName: 'Paracetamol 500mg Tablets', SKU: 'MED-PARA-500', Quantity: 500, Rate: 2.50, TaxRate: 12, Amount: 1250.00, HSNCode: '300490' },
    { PONumber: 'PO-2026-001', ProductName: 'Amoxicillin 250mg Capsules', SKU: 'MED-AMOX-250', Quantity: 200, Rate: 4.80, TaxRate: 12, Amount: 960.00, HSNCode: '300410' },
    { PONumber: 'PO-2026-002', ProductName: 'Surgical Latex Gloves (Box of 100)', SKU: 'EQUIP-GLV-100', Quantity: 50, Rate: 180.00, TaxRate: 18, Amount: 9000.00, HSNCode: '401511' },
  ]), 'Items');
  XLSX.writeFile(wb, 'purchase_orders_sample_template.xlsx');
};

export const downloadPurchaseOrderErrorReport = (errs: any[]) => {
  if (!errs || errs.length === 0) return;
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(errs), 'ValidationErrors');
  XLSX.writeFile(wb, 'purchase_orders_validation_errors.xlsx');
};

export const downloadPurchaseOrderInvalidRows = (errs: any[], parsedDataSummary: { orders: any[]; items: any[] }) => {
  if (!errs || errs.length === 0) return;
  const invalidPOs = new Set<string>(errs.map((e: any) => String(e.value || e.col_val || '').trim()).filter(Boolean));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(parsedDataSummary.orders.filter((o) => invalidPOs.has(getCol(o, 'PONumber', 'po_number', 'RefNo', 'ref_no', 'DocNo')))), 'PurchaseOrders');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(parsedDataSummary.items.filter((i) => invalidPOs.has(getCol(i, 'PONumber', 'po_number', 'RefNo', 'ref_no', 'DocNo')))), 'Items');
  XLSX.writeFile(wb, 'purchase_orders_invalid_rows.xlsx');
};

export const downloadPurchaseOrderCleanedExcel = (parsedDataSummary: { orders: any[]; items: any[] }) => {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(parsedDataSummary.orders), 'PurchaseOrders');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(parsedDataSummary.items), 'Items');
  XLSX.writeFile(wb, 'purchase_orders_cleaned_data.xlsx');
};
