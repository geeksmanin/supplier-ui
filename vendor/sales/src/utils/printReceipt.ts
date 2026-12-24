import { SalesInvoiceFormData } from '../components/SalesInvoiceFormPage.types';
import { getSalesSettingsTerms } from '../hooks/useSalesSettings';

export type PrintFormat = 'thermal' | 'a5' | 'a4';

export interface CompanyPrintDetails {
  name: string;
  addressLines?: string[];
  city?: string;
  state?: string;
  pincode?: string;
  gstin?: string;
  phone?: string;
  email?: string;
}

export interface BuyerPrintDetails {
  name: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  gstin?: string;
  phone?: string;
}

export interface PrintReceiptOptions {
  formData: SalesInvoiceFormData;
  variants?: any[];
  organisations?: any[];
  storeName?: string;
  company?: CompanyPrintDetails;
  buyer?: BuyerPrintDetails;
  termsAndConditions?: string;
  format?: PrintFormat;
}

export interface TaxBreakdownItem {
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

const DEFAULT_SELLER_NAME = 'GLOBAL MOBILE CASE';
const DEFAULT_SELLER_ADDRESS = '2513, DOCTOR VASUNTHARAN COMPLEX,\nTIRUVANATHAPURAM ROAD, MURUGANKURICHI\nTIRUNELVELI - 627 002';
const DEFAULT_SELLER_GSTIN = '33BTRPM5012R1Z4';
const DEFAULT_SELLER_PHONE = '9790414736';
const DEFAULT_TERMS = '1) Goods once sold will not be taken back or Exchanged.\n2) Global Mobiles is not giving the warranty and does not holdout any warranty of product sold.\n3) Global Mobiles will not be responsible for any defective/deficient or unsatisfactory products.\n4) Any such defective or deficient goods has to be repaired only by the authorised service centre of the equipment manufacturer.';

/**
 * Resolves Company / Seller details for printing from Branch details
 */
export function getFallbackCompanyPrintDetails(storeName?: string): CompanyPrintDetails {
  const sellerName = (typeof window !== 'undefined'
    ? (localStorage.getItem('branch_name') || localStorage.getItem('tenant_name'))
    : '') || storeName || DEFAULT_SELLER_NAME;

  const sellerAddress = (typeof window !== 'undefined'
    ? (localStorage.getItem('branch_address') || localStorage.getItem('company_address'))
    : '') || DEFAULT_SELLER_ADDRESS;

  const gstin = (typeof window !== 'undefined'
    ? (localStorage.getItem('branch_gstin') || localStorage.getItem('company_gstin'))
    : '') || DEFAULT_SELLER_GSTIN;

  const phone = (typeof window !== 'undefined'
    ? (localStorage.getItem('branch_phone') || localStorage.getItem('company_phone'))
    : '') || DEFAULT_SELLER_PHONE;

  return {
    name: sellerName,
    gstin,
    phone,
    addressLines: sellerAddress.split('\n').map(l => l.trim()).filter(Boolean)
  };
}

/**
 * Computes GST tax breakdown per tax rate slab
 */
export function calculateTaxBreakdown(lines: any[]): TaxBreakdownItem[] {
  const map = new Map<number, TaxBreakdownItem>();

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
        totalTax: 0
      });
    }

    const item = map.get(rate)!;
    item.taxableAmount += taxable;
    item.cgstAmount += cgstAmt;
    item.sgstAmount += sgstAmt;
    item.igstAmount += igstAmt;
    item.totalTax += (igstAmt > 0 ? igstAmt : (cgstAmt + sgstAmt));
  });

  return Array.from(map.values()).sort((a, b) => a.rate - b.rate);
}

/**
 * Extracts unified buyer details
 */
function extractBuyer(formData: SalesInvoiceFormData, organisations: any[] = [], customBuyer?: BuyerPrintDetails): BuyerPrintDetails {
  if (customBuyer && customBuyer.name) return customBuyer;

  let name = '';
  let phone = '';
  let gstin = formData.customer_gstin || '';
  let address = formData.billing_address || '';

  if (formData.customer_snapshot_json) {
    try {
      const snap = typeof formData.customer_snapshot_json === 'string'
        ? JSON.parse(formData.customer_snapshot_json)
        : formData.customer_snapshot_json;
      if (snap?.name) name = snap.name;
      if (snap?.phone) phone = snap.phone;
      if (snap?.gstin) gstin = snap.gstin;
      if (snap?.address) address = snap.address;
    } catch {}
  }

  if (!name && formData.customer_id) {
    const matched = organisations.find((o: any) => String(o.id) === String(formData.customer_id));
    if (matched) {
      name = matched.name || matched.legal_name || '';
      if (!phone) phone = matched.primary_contact_phone || '';
      if (!gstin) gstin = matched.tax_number || '';
      if (!address && matched.addresses && matched.addresses[0]) {
        const a = matched.addresses[0];
        address = [a.address_line1, a.address_line2, a.city, a.state, a.postal_code].filter(Boolean).join(', ');
      }
    }
  }

  return {
    name: name || 'Walk-in Retail Customer',
    phone,
    gstin,
    address
  };
}

/**
 * Generates semantic thermal receipt HTML for 80mm printers strictly matching SAMPLE BILL THERMAL.pdf
 */
export function generateThermalReceiptHtml(options: PrintReceiptOptions): string {
  const { formData, variants = [], organisations = [], company, buyer: customBuyer, termsAndConditions } = options;
  const invoiceNum = formData.invoice_number || 'INV-DRAFT';
  const dateStr = formData.invoice_date || new Date().toISOString().split('T')[0];

  const fallback = getFallbackCompanyPrintDetails(options.storeName);
  const storeName = company?.name || fallback.name;
  const companyGstin = company?.gstin || fallback.gstin;
  const companyPhone = company?.phone || fallback.phone;
  const companyAddress = (company?.addressLines && company.addressLines.length > 0)
    ? company.addressLines.join(', ')
    : fallback.addressLines?.join(', ') || '';

  const buyer = extractBuyer(formData, organisations, customBuyer);

  let totalQty = 0;
  let totalMrpGross = 0;

  const rowsHtml = formData.lines.map((line, idx) => {
    const selectedVariant = variants.find((v: any) =>
      String(v.id) === String(line.variant_id) || (line.sku && String(v.sku_code || v.sku) === String(line.sku))
    );
    const displayName = (line.product_name_snapshot && line.product_name_snapshot !== 'Product')
      ? line.product_name_snapshot
      : (selectedVariant?.product?.name || selectedVariant?.product_name || selectedVariant?.name || (line.sku ? `Item (${line.sku})` : `Item #${idx + 1}`));

    const sku = line.sku || selectedVariant?.sku_code || selectedVariant?.sku || '';
    const hsn = line.hsn_code_snapshot || '';
    const mrp = Number((line as any).mrp || selectedVariant?.mrp || line.unit_price || 0);
    const qty = Number(line.quantity || 1);
    const freeQty = Number(line.free_qty || 0);
    const lineTotal = Number(line.line_total || (qty * line.unit_price));

    totalQty += qty;
    totalMrpGross += (mrp * qty);

    const metaParts = [
      selectedVariant?.product?.brand_name || selectedVariant?.brand_name || '',
      sku ? `SKU: ${sku}` : '',
      hsn ? `HSN: ${hsn}` : ''
    ].filter(Boolean);

    const serialOrBatch = (line as any).serial_number ? `S/N: ${(line as any).serial_number}` : (line as any).batch_number ? `Batch: ${(line as any).batch_number}` : '';

    return `
      <tr>
        <td class="item-desc bold">${displayName}</td>
        <td class="text-center">${qty}</td>
        <td class="text-center">${freeQty}</td>
        <td class="text-right">${formatAmount(mrp)}</td>
        <td class="text-right">${formatAmount(line.unit_price)}</td>
        <td class="text-right bold">${formatAmount(lineTotal)}</td>
      </tr>
      ${metaParts.length > 0 ? `<tr><td colspan="6" class="item-subtext">${metaParts.join(' | ')}</td></tr>` : ''}
      ${serialOrBatch ? `<tr><td colspan="6" class="item-subtext bold">${serialOrBatch}</td></tr>` : ''}
    `;
  }).join('');

  const totalItemsCount = formData.lines.length;
  const savings = Math.max(0, totalMrpGross - Number(formData.total_amount));
  const taxSlabs = calculateTaxBreakdown(formData.lines);

  const taxRowsHtml = taxSlabs.map(t => `
    <tr>
      <td class="text-left">${t.cgstRate}%</td>
      <td class="text-right">${formatAmount(t.cgstAmount)}</td>
      <td class="text-left">${t.sgstRate}%</td>
      <td class="text-right">${formatAmount(t.sgstAmount)}</td>
      <td class="text-right bold">${formatAmount(t.totalTax)}</td>
    </tr>
  `).join('');

  const termsString = termsAndConditions ||
    (typeof window !== 'undefined' ? localStorage.getItem('sales_settings_terms') : '') ||
    DEFAULT_TERMS;

  const termsList = termsString.split('\n').map(t => t.trim()).filter(Boolean);

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Receipt - ${invoiceNum}</title>
  <style>
    @page {
      size: 80mm auto;
      margin: 0;
    }
    @media print {
      body {
        margin: 0;
        padding: 4mm 3mm;
      }
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", "Courier New", monospace, sans-serif;
      font-size: 11px;
      line-height: 1.3;
      color: #000000;
      background: #ffffff;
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
    .store-name {
      font-size: 14px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 2px;
    }
    .store-meta {
      font-size: 9.5px;
      line-height: 1.25;
      color: #111111;
      margin-bottom: 2px;
    }
    .divider {
      border-top: 1px dashed #000000;
      margin: 5px 0;
    }
    .buyer-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 9.5px;
      margin-bottom: 3px;
    }
    .buyer-table td {
      padding: 1px 0;
      vertical-align: top;
    }
    .items-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 9.5px;
    }
    .items-table th {
      padding: 3px 0;
      border-top: 1px dashed #000000;
      border-bottom: 1px dashed #000000;
      font-size: 9.5px;
      font-weight: 700;
    }
    .item-desc {
      padding-top: 3px;
      font-size: 10px;
      word-break: break-word;
    }
    .item-subtext {
      font-size: 8.5px;
      color: #333333;
      padding-bottom: 2px;
    }
    .totals-summary {
      display: flex;
      justify-content: space-between;
      font-size: 10px;
      margin-top: 4px;
    }
    .tax-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 9px;
      margin-top: 3px;
    }
    .tax-table th {
      border-bottom: 1px dashed #000000;
      padding-bottom: 2px;
    }
    .tax-table td {
      padding: 2px 0;
    }
    .terms-box {
      font-size: 8.5px;
      line-height: 1.3;
      margin-top: 6px;
      color: #222222;
    }
    .terms-box .terms-title {
      font-weight: 700;
      font-size: 9px;
      margin-bottom: 2px;
    }
  </style>
</head>
<body>
  <!-- Header: Company Details from Sales Setting -->
  <div class="text-center">
    <div class="store-name">${storeName}</div>
    ${companyAddress ? `<div class="store-meta">${companyAddress}</div>` : ''}
    ${companyGstin ? `<div class="store-meta bold">GSTIN : ${companyGstin}</div>` : ''}
    ${companyPhone ? `<div class="store-meta">PH: ${companyPhone}</div>` : ''}
    <div class="divider"></div>
  </div>

  <!-- Buyer Details & Bill Metadata -->
  <table class="buyer-table">
    <tr>
      <td style="width: 55%;"><span class="bold">NAME:</span> ${buyer.name}</td>
      <td style="width: 45%;" class="text-right"><span class="bold">Bill No:</span> ${invoiceNum}</td>
    </tr>
    ${buyer.address ? `
    <tr>
      <td colspan="2"><span class="bold">Add:</span> ${buyer.address}</td>
    </tr>` : ''}
    <tr>
      <td>${buyer.gstin ? `<span class="bold">GST :</span> ${buyer.gstin}` : ''}</td>
      <td class="text-right"><span class="bold">Date :</span> ${dateStr}</td>
    </tr>
    ${buyer.phone ? `
    <tr>
      <td><span class="bold">PH:</span> ${buyer.phone}</td>
      <td></td>
    </tr>` : ''}
  </table>

  <!-- Product Details Table: Particulars | Qty | MRP | Rate | Amount -->
  <table class="items-table">
    <thead>
      <tr>
        <th class="text-left" style="width: 34%;">Particulars</th>
        <th class="text-center" style="width: 9%;">Qty</th>
        <th class="text-center" style="width: 9%;">Free</th>
        <th class="text-right" style="width: 15%;">MRP</th>
        <th class="text-right" style="width: 16%;">Rate</th>
        <th class="text-right" style="width: 18%;">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>

  <div class="divider"></div>

  <!-- Totals & Savings -->
  <div class="totals-summary">
    <div style="width: 45%;">
      <div>Tot Items: <span class="bold">${totalItemsCount}</span></div>
      <div>Tot Qty: <span class="bold">${totalQty}</span></div>
      ${savings > 0 ? `<div style="margin-top: 6px; font-size: 10.5px;" class="bold">YOU HAVE SAVED:<br>₹${formatAmount(savings)}</div>` : ''}
    </div>
    <div style="width: 55%;" class="text-right">
      <div>Gross Amt : ₹${formatAmount(formData.subtotal)}</div>
      ${formData.discount_amount > 0 ? `<div>Bill Discount : ₹${formatAmount(formData.discount_amount)}</div>` : ''}
      ${formData.tax_amount > 0 ? `<div>TOT GST Amt : ₹${formatAmount(formData.tax_amount)}</div>` : ''}
      <div class="divider"></div>
      <div style="font-size: 12px;" class="bold">Net Amt : ₹${formatAmount(formData.total_amount)}</div>
      <div class="divider"></div>
    </div>
  </div>

  ${taxSlabs.length > 0 ? `
  <div class="divider"></div>
  <div>
    <div class="bold" style="font-size: 9.5px;">TAX DETAILS :</div>
    <table class="tax-table">
      <thead>
        <tr>
          <th class="text-left">CGST%</th>
          <th class="text-right">CGST Amt</th>
          <th class="text-left">SGST%</th>
          <th class="text-right">SGST Amt</th>
          <th class="text-right">Tot Tax</th>
        </tr>
      </thead>
      <tbody>
        ${taxRowsHtml}
      </tbody>
    </table>
  </div>` : ''}

  ${termsList.length > 0 ? `
  <div class="divider"></div>
  <div class="terms-box">
    <div class="terms-title">Terms & Conditions:</div>
    ${termsList.map((t, i) => `<div>${t.startsWith(`${i + 1}`) ? t : `${i + 1}) ${t}`}</div>`).join('')}
  </div>` : ''}

  <div class="divider"></div>
  <div class="text-center" style="font-size: 8.5px; color: #555; margin-top: 4px;">
    *** Thank you for shopping with us! Please visit again. ***
  </div>
</body>
</html>`;
}

/**
 * Generates semantic A5 invoice HTML (148mm x 210mm)
 */
export function generateA5InvoiceHtml(options: PrintReceiptOptions): string {
  const { formData, variants = [], organisations = [], company, buyer: customBuyer, termsAndConditions } = options;
  const invoiceNum = formData.invoice_number || 'INV-DRAFT';
  const dateStr = formData.invoice_date || new Date().toISOString().split('T')[0];

  const fallback = getFallbackCompanyPrintDetails(options.storeName);
  const storeName = company?.name || fallback.name;
  const companyGstin = company?.gstin || fallback.gstin;
  const companyPhone = company?.phone || fallback.phone;
  const companyAddress = (company?.addressLines && company.addressLines.length > 0)
    ? company.addressLines.join(', ')
    : fallback.addressLines?.join(', ') || '';

  const buyer = extractBuyer(formData, organisations, customBuyer);

  let totalQty = 0;
  let totalMrpGross = 0;

  const rowsHtml = formData.lines.map((line, idx) => {
    const selectedVariant = variants.find((v: any) =>
      String(v.id) === String(line.variant_id) || (line.sku && String(v.sku_code || v.sku) === String(line.sku))
    );
    const displayName = (line.product_name_snapshot && line.product_name_snapshot !== 'Product')
      ? line.product_name_snapshot
      : (selectedVariant?.product?.name || selectedVariant?.product_name || selectedVariant?.name || `Item #${idx + 1}`);

    const hsn = line.hsn_code_snapshot || '';
    const mrp = Number((line as any).mrp || selectedVariant?.mrp || line.unit_price || 0);
    const qty = Number(line.quantity || 1);
    const freeQty = Number(line.free_qty || 0);
    const lineTotal = Number(line.line_total || (qty * line.unit_price));
    totalQty += qty;
    totalMrpGross += (mrp * qty);

    return `
      <tr>
        <td style="text-align: center;">${idx + 1}</td>
        <td>
          <div style="font-weight: 600;">${displayName}</div>
          ${hsn ? `<div style="font-size: 8.5px; color: #555;">HSN: ${hsn}</div>` : ''}
        </td>
        <td style="text-align: center;">${qty}</td>
        <td style="text-align: center;">${Number(line.free_qty || 0)}</td>
        <td style="text-align: right;">₹${formatAmount(mrp)}</td>
        <td style="text-align: right;">₹${formatAmount(line.unit_price)}</td>
        <td style="text-align: right;">${line.tax_percent ? `${line.tax_percent}%` : '0%'}</td>
        <td style="text-align: right; font-weight: 600;">₹${formatAmount(lineTotal)}</td>
      </tr>
    `;
  }).join('');

  const taxSlabs = calculateTaxBreakdown(formData.lines);
  const savings = Math.max(0, totalMrpGross - Number(formData.total_amount));
  const termsString = termsAndConditions ||
    (typeof window !== 'undefined' ? localStorage.getItem('sales_settings_terms') : '') ||
    DEFAULT_TERMS;
  const termsList = termsString.split('\n').map(t => t.trim()).filter(Boolean);

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Tax Invoice - ${invoiceNum}</title>
  <style>
    @page {
      size: A5 portrait;
      margin: 8mm;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 10px;
      line-height: 1.35;
      color: #0f172a;
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    .header-box {
      display: flex;
      justify-content: space-between;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 8px;
      margin-bottom: 8px;
    }
    .company-title {
      font-size: 16px;
      font-weight: 800;
      text-transform: uppercase;
      color: #0f172a;
    }
    .party-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 6px 10px;
      margin-bottom: 8px;
      font-size: 9.5px;
    }
    table.data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 9.5px;
      margin-bottom: 8px;
    }
    table.data-table th {
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      padding: 4px 6px;
      font-weight: 700;
      text-align: left;
    }
    table.data-table td {
      border: 1px solid #cbd5e1;
      padding: 4px 6px;
    }
    .footer-grid {
      display: grid;
      grid-template-columns: 1.2fr 0.8fr;
      gap: 12px;
      margin-top: 6px;
    }
    .totals-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 6px 10px;
      font-size: 10px;
    }
    .totals-row {
      display: flex;
      justify-content: space-between;
      padding: 2px 0;
    }
    .grand-total {
      font-weight: 800;
      font-size: 12px;
      border-top: 1px solid #0f172a;
      padding-top: 4px;
      margin-top: 4px;
    }
  </style>
</head>
<body>
  <div class="header-box">
    <div>
      <div class="company-title">${storeName}</div>
      ${companyAddress ? `<div>${companyAddress}</div>` : ''}
      ${companyGstin ? `<div><strong>GSTIN:</strong> ${companyGstin}</div>` : ''}
      ${companyPhone ? `<div><strong>Phone:</strong> ${companyPhone}</div>` : ''}
    </div>
    <div style="text-align: right;">
      <div style="font-size: 14px; font-weight: 800; color: #2563eb;">TAX INVOICE</div>
      <div><strong>Invoice #:</strong> ${invoiceNum}</div>
      <div><strong>Date:</strong> ${dateStr}</div>
      <div><strong>Status:</strong> ${formData.status || 'PAID'}</div>
    </div>
  </div>

  <div class="party-grid">
    <div>
      <div style="font-weight: 700; border-bottom: 1px solid #e2e8f0; margin-bottom: 2px;">BILL TO:</div>
      <div><strong>${buyer.name}</strong></div>
      ${buyer.address ? `<div>${buyer.address}</div>` : ''}
      ${buyer.phone ? `<div>Phone: ${buyer.phone}</div>` : ''}
      ${buyer.gstin ? `<div>GSTIN: ${buyer.gstin}</div>` : ''}
    </div>
    <div>
      <div style="font-weight: 700; border-bottom: 1px solid #e2e8f0; margin-bottom: 2px;">TRANSACTION DETAILS:</div>
      <div><strong>Payment Terms:</strong> ${formData.payment_terms || 'Immediate'}</div>
      <div><strong>Total Items:</strong> ${formData.lines.length}</div>
      <div><strong>Total Quantity:</strong> ${totalQty}</div>
      ${savings > 0 ? `<div style="color: #047857; font-weight: 700;">Customer Savings: ₹${formatAmount(savings)}</div>` : ''}
    </div>
  </div>

  <table class="data-table">
    <thead>
      <tr>
        <th style="width: 5%; text-align: center;">#</th>
        <th style="width: 34%;">Description of Goods</th>
        <th style="width: 8%; text-align: center;">Qty</th>
        <th style="width: 8%; text-align: center;">Free</th>
        <th style="width: 11%; text-align: right;">MRP</th>
        <th style="width: 12%; text-align: right;">Rate</th>
        <th style="width: 8%; text-align: right;">Tax %</th>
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
      <div style="font-weight: 700; font-size: 9.5px; margin-bottom: 2px;">Tax Breakdown:</div>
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
      <div class="totals-row">
        <span>Subtotal:</span>
        <span>₹${formatAmount(formData.subtotal)}</span>
      </div>
      ${formData.discount_amount > 0 ? `
      <div class="totals-row">
        <span>Discount:</span>
        <span>-₹${formatAmount(formData.discount_amount)}</span>
      </div>` : ''}
      <div class="totals-row">
        <span>Tax Amount (GST):</span>
        <span>₹${formatAmount(formData.tax_amount)}</span>
      </div>
      <div class="totals-row grand-total">
        <span>NET PAYABLE:</span>
        <span>₹${formatAmount(formData.total_amount)}</span>
      </div>
      <div style="margin-top: 18px; text-align: center; font-size: 8.5px; border-top: 1px dashed #cbd5e1; padding-top: 6px;">
        Authorized Signatory
      </div>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Generates semantic A4 invoice HTML (210mm x 297mm)
 */
export function generateA4InvoiceHtml(options: PrintReceiptOptions): string {
  const { formData, variants = [], organisations = [], company, buyer: customBuyer, termsAndConditions } = options;
  const invoiceNum = formData.invoice_number || 'INV-DRAFT';
  const dateStr = formData.invoice_date || new Date().toISOString().split('T')[0];

  const fallback = getFallbackCompanyPrintDetails(options.storeName);
  const storeName = company?.name || fallback.name;
  const companyGstin = company?.gstin || fallback.gstin;
  const companyPhone = company?.phone || fallback.phone;
  const companyEmail = company?.email || '';
  const companyAddress = (company?.addressLines && company.addressLines.length > 0)
    ? company.addressLines.join(', ')
    : fallback.addressLines?.join(', ') || '';

  const buyer = extractBuyer(formData, organisations, customBuyer);

  let totalQty = 0;
  let totalMrpGross = 0;

  const rowsHtml = formData.lines.map((line, idx) => {
    const selectedVariant = variants.find((v: any) =>
      String(v.id) === String(line.variant_id) || (line.sku && String(v.sku_code || v.sku) === String(line.sku))
    );
    const displayName = (line.product_name_snapshot && line.product_name_snapshot !== 'Product')
      ? line.product_name_snapshot
      : (selectedVariant?.product?.name || selectedVariant?.product_name || selectedVariant?.name || `Item #${idx + 1}`);

    const hsn = line.hsn_code_snapshot || '';
    const mrp = Number((line as any).mrp || selectedVariant?.mrp || line.unit_price || 0);
    const qty = Number(line.quantity || 1);
    const freeQty = Number(line.free_qty || 0);
    const lineTotal = Number(line.line_total || (qty * line.unit_price));
    totalQty += qty;
    totalMrpGross += (mrp * qty);

    return `
      <tr>
        <td style="text-align: center;">${idx + 1}</td>
        <td>
          <div style="font-weight: 700; font-size: 12px;">${displayName}</div>
          <div style="font-size: 10px; color: #555;">
            ${hsn ? `HSN/SAC: ${hsn}` : ''} ${line.sku ? `| SKU: ${line.sku}` : ''}
          </div>
        </td>
        <td style="text-align: center;">${qty}</td>
        <td style="text-align: center;">${Number(line.free_qty || 0)}</td>
        <td style="text-align: right;">₹${formatAmount(mrp)}</td>
        <td style="text-align: right;">₹${formatAmount(line.unit_price)}</td>
        <td style="text-align: right;">${line.tax_percent ? `${line.tax_percent}%` : '0%'}</td>
        <td style="text-align: right; font-weight: 700;">₹${formatAmount(lineTotal)}</td>
      </tr>
    `;
  }).join('');

  const taxSlabs = calculateTaxBreakdown(formData.lines);
  const savings = Math.max(0, totalMrpGross - Number(formData.total_amount));
  const termsString = termsAndConditions ||
    (typeof window !== 'undefined' ? localStorage.getItem('sales_settings_terms') : '') ||
    DEFAULT_TERMS;
  const termsList = termsString.split('\n').map(t => t.trim()).filter(Boolean);

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Tax Invoice - ${invoiceNum}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 12mm;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 11px;
      line-height: 1.4;
      color: #0f172a;
      margin: 0;
      padding: 0;
    }
    .header-box {
      display: flex;
      justify-content: space-between;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 12px;
      margin-bottom: 12px;
    }
    .company-title {
      font-size: 20px;
      font-weight: 800;
      text-transform: uppercase;
      color: #0f172a;
    }
    .party-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 10px 14px;
      margin-bottom: 12px;
    }
    table.data-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 12px;
    }
    table.data-table th {
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      padding: 6px 8px;
      font-weight: 700;
    }
    table.data-table td {
      border: 1px solid #cbd5e1;
      padding: 6px 8px;
    }
    .footer-grid {
      display: grid;
      grid-template-columns: 1.3fr 0.7fr;
      gap: 16px;
      margin-top: 10px;
    }
    .totals-box {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 10px 14px;
    }
    .totals-row {
      display: flex;
      justify-content: space-between;
      padding: 3px 0;
    }
    .grand-total {
      font-weight: 800;
      font-size: 14px;
      border-top: 2px solid #0f172a;
      padding-top: 6px;
      margin-top: 6px;
    }
  </style>
</head>
<body>
  <div class="header-box">
    <div>
      <div class="company-title">${storeName}</div>
      ${companyAddress ? `<div>${companyAddress}</div>` : ''}
      ${companyGstin ? `<div><strong>GSTIN:</strong> ${companyGstin}</div>` : ''}
      ${companyPhone ? `<div><strong>Phone:</strong> ${companyPhone}</div>` : ''}
      ${companyEmail ? `<div><strong>Email:</strong> ${companyEmail}</div>` : ''}
    </div>
    <div style="text-align: right;">
      <div style="font-size: 18px; font-weight: 800; color: #2563eb;">TAX INVOICE</div>
      <div><strong>Invoice #:</strong> ${invoiceNum}</div>
      <div><strong>Date:</strong> ${dateStr}</div>
      <div><strong>Payment Terms:</strong> ${formData.payment_terms || 'Immediate'}</div>
      <div><strong>Status:</strong> ${formData.status || 'PAID'}</div>
    </div>
  </div>

  <div class="party-grid">
    <div>
      <div style="font-weight: 700; font-size: 12px; border-bottom: 1px solid #cbd5e1; margin-bottom: 4px;">BILL TO:</div>
      <div style="font-weight: 700; font-size: 12px;">${buyer.name}</div>
      ${buyer.address ? `<div>${buyer.address}</div>` : ''}
      ${buyer.phone ? `<div>Phone: ${buyer.phone}</div>` : ''}
      ${buyer.gstin ? `<div>GSTIN: ${buyer.gstin}</div>` : ''}
    </div>
    <div>
      <div style="font-weight: 700; font-size: 12px; border-bottom: 1px solid #cbd5e1; margin-bottom: 4px;">SUMMARY & SAVINGS:</div>
      <div>Total Line Items: <strong>${formData.lines.length}</strong></div>
      <div>Total Quantity: <strong>${totalQty}</strong></div>
      ${savings > 0 ? `<div style="color: #047857; font-weight: 700; margin-top: 4px;">YOU HAVE SAVED: ₹${formatAmount(savings)}</div>` : ''}
    </div>
  </div>

  <table class="data-table">
    <thead>
      <tr>
        <th style="width: 5%; text-align: center;">#</th>
        <th style="width: 36%;">Item Description</th>
        <th style="width: 8%; text-align: center;">Qty</th>
        <th style="width: 8%; text-align: center;">Free</th>
        <th style="width: 10%; text-align: right;">MRP</th>
        <th style="width: 11%; text-align: right;">Rate</th>
        <th style="width: 8%; text-align: right;">Tax %</th>
        <th style="width: 15%; text-align: right;">Total</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>

  <div class="footer-grid">
    <div>
      ${taxSlabs.length > 0 ? `
      <div style="font-weight: 700; margin-bottom: 4px;">Tax Schedule:</div>
      <table style="width: 100%; border-collapse: collapse; font-size: 10px; margin-bottom: 10px;">
        <tr style="background: #f1f5f9; border-bottom: 1px solid #cbd5e1;">
          <th style="padding: 4px 6px; text-align: left;">Rate</th>
          <th style="padding: 4px 6px; text-align: right;">Taxable Amount</th>
          <th style="padding: 4px 6px; text-align: right;">CGST Amount</th>
          <th style="padding: 4px 6px; text-align: right;">SGST Amount</th>
          <th style="padding: 4px 6px; text-align: right;">Total Tax</th>
        </tr>
        ${taxSlabs.map(t => `
        <tr style="border-bottom: 1px dotted #cbd5e1;">
          <td style="padding: 4px 6px;">${t.rate}%</td>
          <td style="padding: 4px 6px; text-align: right;">₹${formatAmount(t.taxableAmount)}</td>
          <td style="padding: 4px 6px; text-align: right;">₹${formatAmount(t.cgstAmount)}</td>
          <td style="padding: 4px 6px; text-align: right;">₹${formatAmount(t.sgstAmount)}</td>
          <td style="padding: 4px 6px; text-align: right; font-weight: 700;">₹${formatAmount(t.totalTax)}</td>
        </tr>`).join('')}
      </table>` : ''}

      ${termsList.length > 0 ? `
      <div style="font-size: 9.5px; color: #333; line-height: 1.4;">
        <strong>Terms & Conditions:</strong>
        ${termsList.map((t, i) => `<div>${t.startsWith(`${i + 1}`) ? t : `${i + 1}) ${t}`}</div>`).join('')}
      </div>` : ''}
    </div>

    <div class="totals-box">
      <div class="totals-row">
        <span>Subtotal:</span>
        <span>₹${formatAmount(formData.subtotal)}</span>
      </div>
      ${formData.discount_amount > 0 ? `
      <div class="totals-row">
        <span>Discount:</span>
        <span>-₹${formatAmount(formData.discount_amount)}</span>
      </div>` : ''}
      <div class="totals-row">
        <span>Taxes (GST):</span>
        <span>₹${formatAmount(formData.tax_amount)}</span>
      </div>
      <div class="totals-row grand-total">
        <span>TOTAL PAYABLE:</span>
        <span>₹${formatAmount(formData.total_amount)}</span>
      </div>
      <div style="margin-top: 30px; text-align: center; border-top: 1px dashed #cbd5e1; padding-top: 8px;">
        Authorized Signatory
      </div>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Generates invoice receipt HTML based on selected format
 */
export const generateInvoiceReceiptHtml = (options: PrintReceiptOptions): string => {
  const format = options.format || 'thermal';
  if (format === 'a5') {
    return generateA5InvoiceHtml(options);
  }
  if (format === 'a4') {
    return generateA4InvoiceHtml(options);
  }
  return generateThermalReceiptHtml(options);
};

/**
 * Universal print invoice runner via isolated iframe
 */
export const printInvoiceReceipt = async (options: PrintReceiptOptions): Promise<void> => {
  try {
    // If company details are missing, resolve from Branch details
    if (!options.company) {
      options.company = getFallbackCompanyPrintDetails(options.storeName);
    }
    // If terms are missing, load from Branch terms or Sales Settings terms
    if (!options.termsAndConditions) {
      try {
        const branchTerms = typeof window !== 'undefined' ? localStorage.getItem('branch_terms') : '';
        options.termsAndConditions = branchTerms || await getSalesSettingsTerms();
      } catch (err) {
        console.warn('printInvoiceReceipt: Error loading terms', err);
      }
    }

    const html = generateInvoiceReceiptHtml(options);
    const iframe = document.createElement('iframe');
    iframe.id = 'invoice-receipt-print-frame';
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
        console.error('printInvoiceReceipt: Execution failed', err);
      } finally {
        setTimeout(() => {
          if (document.body.contains(iframe)) {
            document.body.removeChild(iframe);
          }
        }, 1500);
      }
    }, 250);
  } catch (err) {
    console.error('printInvoiceReceipt: Failed to print receipt', err);
    window.print();
  }
};

/**
 * Backwards compatible export
 */
export const printInvoiceThermalReceipt = (options: PrintReceiptOptions): void => {
  printInvoiceReceipt({ ...options, format: options.format || 'thermal' });
};
