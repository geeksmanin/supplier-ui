export type PrintFormat = 'thermal' | 'a5' | 'a4';

export interface CompanyPrintInfo {
  name?: string;
  address?: string;
  gstin?: string;
  phone?: string;
}

export interface PrintPurchaseInvoiceOptions {
  invoice: any;
  company?: CompanyPrintInfo;
  termsAndConditions?: string;
  format?: PrintFormat;
}

export interface PurchaseTaxBreakdown {
  rate: number;
  taxableAmount: number;
  cgstRate: number;
  cgstAmount: number;
  sgstRate: number;
  sgstAmount: number;
  igstRate: number;
  igstAmount: number;
  totalTax: number;
}

const formatAmount = (amt: number): string => {
  return (Number(amt) || 0).toFixed(2);
};

export function calculatePurchaseTaxBreakdown(lines: any[] = []): PurchaseTaxBreakdown[] {
  const map = new Map<number, PurchaseTaxBreakdown>();

  lines.forEach((l) => {
    const rate = Number(l.tax_percent || l.tax_rate || 0);
    const lineTotal = Number(l.line_total || (Number(l.quantity || 1) * Number(l.unit_price || 0)));
    const taxAmt = Number(l.tax_amount || (rate > 0 ? lineTotal - (lineTotal / (1 + rate / 100)) : 0));
    const taxable = lineTotal - taxAmt;

    const cgstAmt = Number(l.cgst_amount !== undefined ? l.cgst_amount : (taxAmt / 2));
    const sgstAmt = Number(l.sgst_amount !== undefined ? l.sgst_amount : (taxAmt / 2));
    const igstAmt = Number(l.igst_amount !== undefined ? l.igst_amount : 0);

    if (!map.has(rate)) {
      map.set(rate, {
        rate,
        taxableAmount: 0,
        cgstRate: rate > 0 ? rate / 2 : 0,
        cgstAmount: 0,
        sgstRate: rate > 0 ? rate / 2 : 0,
        sgstAmount: 0,
        igstRate: rate,
        igstAmount: 0,
        totalTax: 0,
      });
    }

    const entry = map.get(rate)!;
    entry.taxableAmount += taxable;
    entry.cgstAmount += cgstAmt;
    entry.sgstAmount += sgstAmt;
    entry.igstAmount += igstAmt;
    entry.totalTax += (igstAmt > 0 ? igstAmt : (cgstAmt + sgstAmt));
  });

  return Array.from(map.values()).sort((a, b) => a.rate - b.rate);
}

const DEFAULT_BUYER_NAME = 'GLOBAL MOBILE CASE';
const DEFAULT_BUYER_ADDRESS = '2513, DOCTOR VASUNTHARAN COMPLEX,\nTIRUVANATHAPURAM ROAD, MURUGANKURICHI\nTIRUNELVELI - 627 002';
const DEFAULT_BUYER_GSTIN = '33BTRPM5012R1Z4';
const DEFAULT_BUYER_PHONE = '9790414736';
const DEFAULT_PURCHASE_TERMS = '1) Goods received subject to quality inspection & verification.\n2) Discrepancies must be reported within 48 hours of receipt.\n3) Payment subject to verified purchase order terms.';

/**
 * 80mm thermal receipt format for Purchase Invoice
 */
export function generatePurchaseThermalReceiptHtml(options: PrintPurchaseInvoiceOptions): string {
  const { invoice, company, termsAndConditions } = options;
  const storeName = company?.name ||
    (typeof window !== 'undefined' ? (localStorage.getItem('branch_name') || localStorage.getItem('tenant_name')) : '') ||
    DEFAULT_BUYER_NAME;
  const companyAddress = company?.address ||
    (typeof window !== 'undefined' ? (localStorage.getItem('branch_address') || localStorage.getItem('company_address')) : '') ||
    DEFAULT_BUYER_ADDRESS;
  const companyGstin = company?.gstin ||
    (typeof window !== 'undefined' ? (localStorage.getItem('branch_gstin') || localStorage.getItem('company_gstin')) : '') ||
    DEFAULT_BUYER_GSTIN;
  const companyPhone = company?.phone ||
    (typeof window !== 'undefined' ? (localStorage.getItem('branch_phone') || localStorage.getItem('company_phone')) : '') ||
    DEFAULT_BUYER_PHONE;

  const docNum = invoice.document_number || `PINV-${invoice.id || 'DRAFT'}`;
  const vendorBillNo = invoice.vendor_invoice_number || '—';
  const dateStr = invoice.invoice_date || invoice.document_date || new Date().toISOString().split('T')[0];

  const supplierName = invoice.supplier_name || 'Vendor';
  const supplierGstin = invoice.supplier_gstin || '';
  const supplierPhone = invoice.supplier_phone || '';
  const supplierAddress = invoice.supplier_address || '';

  const lines = invoice.lines || [];
  let totalQty = 0;
  let totalFreeQty = 0;
  let totalGross = 0;

  const rowsHtml = lines.map((l: any, idx: number) => {
    const qty = Number(l.quantity || 1);
    const freeQty = Number(l.free_qty || 0);
    const rate = Number(l.unit_price || 0);
    const lineTotal = Number(l.line_total || (qty * rate));
    const mrp = Number(l.mrp || rate);

    totalQty += qty;
    totalFreeQty += freeQty;
    totalGross += lineTotal;

    const displayName = l.item_name || `Item #${idx + 1}`;
    const metaParts = [
      l.sku ? `SKU: ${l.sku}` : '',
      l.hsn_code ? `HSN: ${l.hsn_code}` : '',
      l.batch_number ? `Batch: ${l.batch_number}` : ''
    ].filter(Boolean);

    return `
      <tr>
        <td class="item-name bold">${displayName}</td>
        <td class="text-center">${qty}</td>
        <td class="text-center">${freeQty}</td>
        <td class="text-right">${formatAmount(mrp)}</td>
        <td class="text-right">${formatAmount(rate)}</td>
        <td class="text-right bold">${formatAmount(lineTotal)}</td>
      </tr>
      ${metaParts.length > 0 ? `<tr><td colspan="6" class="item-meta">${metaParts.join(' | ')}</td></tr>` : ''}
    `;
  }).join('');

  const taxSlabs = calculatePurchaseTaxBreakdown(lines);
  const termsString = termsAndConditions ||
    (typeof window !== 'undefined' ? localStorage.getItem('sales_settings_terms') : '') ||
    DEFAULT_PURCHASE_TERMS;
  const termsList = termsString.split('\n').map(t => t.trim()).filter(Boolean);

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Purchase Invoice - ${docNum}</title>
  <style>
    @page { size: 80mm auto; margin: 0; }
    @media print { body { margin: 0; padding: 4mm 3mm; } }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace, sans-serif;
      font-size: 11px;
      line-height: 1.3;
      color: #000;
      background: #fff;
      width: 72mm;
      margin: 0 auto;
      padding: 6px 4px;
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .text-left { text-align: left; }
    .bold { font-weight: 700; }
    .title { font-size: 13px; font-weight: 800; text-transform: uppercase; margin-bottom: 2px; }
    .meta-text { font-size: 9.5px; color: #111; margin-bottom: 2px; }
    .divider { border-top: 1px dashed #000; margin: 5px 0; }
    .meta-table { width: 100%; border-collapse: collapse; font-size: 9.5px; margin-bottom: 3px; }
    .meta-table td { padding: 1px 0; vertical-align: top; }
    .items-table { width: 100%; border-collapse: collapse; font-size: 9.5px; }
    .items-table th { padding: 3px 0; border-top: 1px dashed #000; border-bottom: 1px dashed #000; font-size: 9.5px; }
    .item-name { padding-top: 3px; font-size: 10px; word-break: break-word; }
    .item-meta { font-size: 8.5px; color: #333; padding-bottom: 2px; }
    .totals-summary { display: flex; justify-content: space-between; font-size: 10px; margin-top: 4px; }
  </style>
</head>
<body>
  <div class="text-center">
    <div class="title">${storeName}</div>
    ${companyAddress ? `<div class="meta-text">${companyAddress}</div>` : ''}
    ${companyGstin ? `<div class="meta-text bold">GSTIN : ${companyGstin}</div>` : ''}
    ${companyPhone ? `<div class="meta-text">PH: ${companyPhone}</div>` : ''}
    <div style="font-size: 10.5px; font-weight: 700; margin-top: 2px;">PURCHASE INVOICE / VOUCHER</div>
    <div class="divider"></div>
  </div>

  <table class="meta-table">
    <tr>
      <td style="width: 55%;"><span class="bold">VENDOR:</span> ${supplierName}</td>
      <td style="width: 45%;" class="text-right"><span class="bold">Doc #:</span> ${docNum}</td>
    </tr>
    ${supplierAddress ? `<tr><td colspan="2"><span class="bold">Add:</span> ${supplierAddress}</td></tr>` : ''}
    <tr>
      <td>${supplierGstin ? `<span class="bold">GST:</span> ${supplierGstin}` : ''}</td>
      <td class="text-right"><span class="bold">Date:</span> ${dateStr}</td>
    </tr>
    <tr>
      <td>${supplierPhone ? `<span class="bold">PH:</span> ${supplierPhone}` : ''}</td>
      <td class="text-right"><span class="bold">Bill #:</span> ${vendorBillNo}</td>
    </tr>
  </table>

  <table class="items-table">
    <thead>
      <tr>
        <th class="text-left" style="width: 34%;">Particulars</th>
        <th class="text-center" style="width: 9%;">Qty</th>
        <th class="text-center" style="width: 9%;">Free</th>
        <th class="text-right" style="width: 15%;">MRP</th>
        <th class="text-right" style="width: 15%;">Rate</th>
        <th class="text-right" style="width: 18%;">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>

  <div class="divider"></div>

  <div class="totals-summary">
    <div style="width: 45%;">
      <div>Tot Items: <span class="bold">${lines.length}</span></div>
      <div>Tot Qty: <span class="bold">${totalQty}</span>${totalFreeQty > 0 ? ` (+${totalFreeQty} Free)` : ''}</div>
      <div>Status: <span class="bold">${invoice.status || 'PAID'}</span></div>
    </div>
    <div style="width: 55%;" class="text-right">
      <div>Gross Amt : ₹${formatAmount(invoice.subtotal || totalGross)}</div>
      ${invoice.discount_amount > 0 ? `<div>Discount : -₹${formatAmount(invoice.discount_amount)}</div>` : ''}
      <div>TOT GST Amt : ₹${formatAmount(invoice.tax_amount || 0)}</div>
      <div class="divider"></div>
      <div style="font-size: 12px;" class="bold">Net Payable : ₹${formatAmount(invoice.total_amount || 0)}</div>
      <div class="divider"></div>
    </div>
  </div>

  ${taxSlabs.length > 0 ? `
  <div class="divider"></div>
  <div style="font-size: 9.5px; font-weight: 700; margin-bottom: 2px;">TAX DETAILS :</div>
  <table style="width: 100%; border-collapse: collapse; font-size: 9px;">
    <thead>
      <tr style="border-bottom: 1px dashed #000;">
        <th class="text-left">CGST%</th>
        <th class="text-right">CGST Amt</th>
        <th class="text-left">SGST%</th>
        <th class="text-right">SGST Amt</th>
        <th class="text-right">Tot Tax</th>
      </tr>
    </thead>
    <tbody>
      ${taxSlabs.map(t => `
      <tr>
        <td class="text-left">${t.cgstRate}%</td>
        <td class="text-right">${formatAmount(t.cgstAmount)}</td>
        <td class="text-left">${t.sgstRate}%</td>
        <td class="text-right">${formatAmount(t.sgstAmount)}</td>
        <td class="text-right bold">${formatAmount(t.totalTax)}</td>
      </tr>`).join('')}
    </tbody>
  </table>` : ''}

  ${termsList.length > 0 ? `
  <div class="divider"></div>
  <div style="font-size: 8.5px; color: #222; margin-top: 4px;">
    <div class="bold">Terms & Conditions:</div>
    ${termsList.map((t, i) => `<div>${t.startsWith(`${i + 1}`) ? t : `${i + 1}) ${t}`}</div>`).join('')}
  </div>` : ''}

  <div class="divider"></div>
  <div class="text-center" style="font-size: 8.5px; color: #555; margin-top: 4px;">
    *** Goods Inward Voucher - Geeksman ERP ***
  </div>
</body>
</html>`;
}

/**
 * A5 Sheet Format for Purchase Invoice
 */
export function generatePurchaseA5InvoiceHtml(options: PrintPurchaseInvoiceOptions): string {
  const { invoice, company, termsAndConditions } = options;
  const storeName = company?.name ||
    (typeof window !== 'undefined' ? (localStorage.getItem('branch_name') || localStorage.getItem('tenant_name')) : '') ||
    DEFAULT_BUYER_NAME;
  const companyAddress = company?.address ||
    (typeof window !== 'undefined' ? (localStorage.getItem('branch_address') || localStorage.getItem('company_address')) : '') ||
    DEFAULT_BUYER_ADDRESS;
  const companyGstin = company?.gstin ||
    (typeof window !== 'undefined' ? (localStorage.getItem('branch_gstin') || localStorage.getItem('company_gstin')) : '') ||
    DEFAULT_BUYER_GSTIN;
  const companyPhone = company?.phone ||
    (typeof window !== 'undefined' ? (localStorage.getItem('branch_phone') || localStorage.getItem('company_phone')) : '') ||
    DEFAULT_BUYER_PHONE;

  const docNum = invoice.document_number || `PINV-${invoice.id || 'DRAFT'}`;
  const vendorBillNo = invoice.vendor_invoice_number || '—';
  const dateStr = invoice.invoice_date || invoice.document_date || new Date().toISOString().split('T')[0];

  const lines = invoice.lines || [];
  let totalQty = 0;

  const rowsHtml = lines.map((l: any, idx: number) => {
    const qty = Number(l.quantity || 1);
    const rate = Number(l.unit_price || 0);
    const lineTotal = Number(l.line_total || (qty * rate));
    totalQty += qty;

    return `
      <tr>
        <td style="text-align: center;">${idx + 1}</td>
        <td>
          <div style="font-weight: 600;">${l.item_name || 'Item'}</div>
          ${l.hsn_code ? `<div style="font-size: 8.5px; color: #555;">HSN: ${l.hsn_code}</div>` : ''}
        </td>
        <td style="text-align: center;">${qty}</td>
        <td style="text-align: right;">₹${formatAmount(rate)}</td>
        <td style="text-align: right;">${l.tax_percent ? `${l.tax_percent}%` : '0%'}</td>
        <td style="text-align: right; font-weight: 600;">₹${formatAmount(lineTotal)}</td>
      </tr>
    `;
  }).join('');

  const taxSlabs = calculatePurchaseTaxBreakdown(lines);
  const termsString = termsAndConditions ||
    (typeof window !== 'undefined' ? localStorage.getItem('sales_settings_terms') : '') ||
    DEFAULT_PURCHASE_TERMS;
  const termsList = termsString.split('\n').map(t => t.trim()).filter(Boolean);

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Purchase Voucher - ${docNum}</title>
  <style>
    @page { size: A5 portrait; margin: 8mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 10px; line-height: 1.35; color: #0f172a; margin: 0; }
    .header-box { display: flex; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 8px; }
    .party-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 6px 10px; margin-bottom: 8px; font-size: 9.5px; }
    table.data-table { width: 100%; border-collapse: collapse; font-size: 9.5px; margin-bottom: 8px; }
    table.data-table th, table.data-table td { border: 1px solid #cbd5e1; padding: 4px 6px; }
    table.data-table th { background: #f1f5f9; font-weight: 700; text-align: left; }
    .footer-grid { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 12px; margin-top: 6px; }
    .totals-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 6px 10px; font-size: 10px; }
    .totals-row { display: flex; justify-content: space-between; padding: 2px 0; }
  </style>
</head>
<body>
  <div class="header-box">
    <div>
      <div style="font-size: 16px; font-weight: 800; text-transform: uppercase;">${storeName}</div>
      ${companyAddress ? `<div>${companyAddress}</div>` : ''}
      ${companyGstin ? `<div><strong>GSTIN:</strong> ${companyGstin}</div>` : ''}
      ${companyPhone ? `<div><strong>Phone:</strong> ${companyPhone}</div>` : ''}
    </div>
    <div style="text-align: right;">
      <div style="font-size: 14px; font-weight: 800; color: #2563eb;">PURCHASE INVOICE</div>
      <div><strong>Voucher #:</strong> ${docNum}</div>
      <div><strong>Vendor Bill #:</strong> ${vendorBillNo}</div>
      <div><strong>Date:</strong> ${dateStr}</div>
      <div><strong>Status:</strong> ${invoice.status || 'PAID'}</div>
    </div>
  </div>

  <div class="party-grid">
    <div>
      <div style="font-weight: 700; border-bottom: 1px solid #e2e8f0; margin-bottom: 2px;">VENDOR / SUPPLIER:</div>
      <div><strong>${invoice.supplier_name || 'Vendor'}</strong></div>
      ${invoice.supplier_address ? `<div>${invoice.supplier_address}</div>` : ''}
      ${invoice.supplier_phone ? `<div>Phone: ${invoice.supplier_phone}</div>` : ''}
      ${invoice.supplier_gstin ? `<div>GSTIN: ${invoice.supplier_gstin}</div>` : ''}
    </div>
    <div>
      <div style="font-weight: 700; border-bottom: 1px solid #e2e8f0; margin-bottom: 2px;">INVOICE SUMMARY:</div>
      <div>Total Line Items: <strong>${lines.length}</strong></div>
      <div>Total Inward Qty: <strong>${totalQty}</strong></div>
      <div>Branch: <strong>${invoice.business_code || invoice.branch_code || 'HQ'}</strong></div>
    </div>
  </div>

  <table class="data-table">
    <thead>
      <tr>
        <th style="width: 5%; text-align: center;">#</th>
        <th style="width: 45%;">Item Description</th>
        <th style="width: 10%; text-align: center;">Qty</th>
        <th style="width: 15%; text-align: right;">Rate</th>
        <th style="width: 10%; text-align: right;">Tax%</th>
        <th style="width: 15%; text-align: right;">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>

  <div class="footer-grid">
    <div>
      ${taxSlabs.length > 0 ? `
      <div style="font-weight: 700; font-size: 9.5px; margin-bottom: 2px;">Tax Schedule:</div>
      <table style="width: 100%; border-collapse: collapse; font-size: 9px; margin-bottom: 6px;">
        <tr style="background: #f1f5f9; border-bottom: 1px solid #cbd5e1;">
          <th style="padding: 2px 4px; text-align: left;">Rate</th>
          <th style="padding: 2px 4px; text-align: right;">Taxable</th>
          <th style="padding: 2px 4px; text-align: right;">CGST</th>
          <th style="padding: 2px 4px; text-align: right;">SGST</th>
          <th style="padding: 2px 4px; text-align: right;">Total Tax</th>
        </tr>
        ${taxSlabs.map(t => `
        <tr style="border-bottom: 1px dotted #cbd5e1;">
          <td style="padding: 2px 4px;">${t.rate}%</td>
          <td style="padding: 2px 4px; text-align: right;">₹${formatAmount(t.taxableAmount)}</td>
          <td style="padding: 2px 4px; text-align: right;">₹${formatAmount(t.cgstAmount)}</td>
          <td style="padding: 2px 4px; text-align: right;">₹${formatAmount(t.sgstAmount)}</td>
          <td style="padding: 2px 4px; text-align: right; font-weight: 600;">₹${formatAmount(t.totalTax)}</td>
        </tr>`).join('')}
      </table>` : ''}

      ${termsList.length > 0 ? `
      <div style="font-size: 8px; color: #333; line-height: 1.3;">
        <strong>Terms & Conditions:</strong>
        ${termsList.map((t, i) => `<div>${t.startsWith(`${i + 1}`) ? t : `${i + 1}) ${t}`}</div>`).join('')}
      </div>` : ''}
    </div>

    <div class="totals-box">
      <div class="totals-row"><span>Subtotal:</span><span>₹${formatAmount(invoice.subtotal || 0)}</span></div>
      ${invoice.discount_amount > 0 ? `<div class="totals-row"><span>Discount:</span><span>-₹${formatAmount(invoice.discount_amount)}</span></div>` : ''}
      <div class="totals-row"><span>Taxes (GST):</span><span>₹${formatAmount(invoice.tax_amount || 0)}</span></div>
      <div class="totals-row" style="font-weight: 800; font-size: 12px; border-top: 1px solid #0f172a; padding-top: 4px; margin-top: 4px;">
        <span>NET AMOUNT:</span><span>₹${formatAmount(invoice.total_amount || 0)}</span>
      </div>
      <div style="margin-top: 16px; text-align: center; font-size: 8.5px; border-top: 1px dashed #cbd5e1; padding-top: 4px;">
        Verified & Received By
      </div>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Universal print runner for Purchase Invoices
 */
export const printPurchaseInvoiceReceipt = (options: PrintPurchaseInvoiceOptions): void => {
  try {
    const format = options.format || 'thermal';
    const html = format === 'a5' || format === 'a4'
      ? generatePurchaseA5InvoiceHtml(options)
      : generatePurchaseThermalReceiptHtml(options);

    const iframe = document.createElement('iframe');
    iframe.id = 'purchase-receipt-print-frame';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = 'none';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      window.print();
      return;
    }

    doc.open();
    doc.write(html);
    doc.close();

    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch (err) {
        console.error('printPurchaseInvoiceReceipt: Execution failed', err);
      } finally {
        setTimeout(() => {
          if (document.body.contains(iframe)) {
            document.body.removeChild(iframe);
          }
        }, 1500);
      }
    }, 250);
  } catch (err) {
    console.error('printPurchaseInvoiceReceipt: Failed to print receipt', err);
    window.print();
  }
};
