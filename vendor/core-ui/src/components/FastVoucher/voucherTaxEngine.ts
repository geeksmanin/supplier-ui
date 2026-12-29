import { VoucherLineItem, VoucherSummary, VoucherPartyOption } from './FastVoucherEntryLayout.types';

export interface TaxSlabBreakdown {
  rate: number;
  taxableAmount: number;
  taxAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
}

export interface TaxEngineInput {
  items: VoucherLineItem[];
  party?: VoucherPartyOption | null;
  companyGstin?: string;
  companyStateCode?: string;
  documentDiscountAmount?: number;
  documentDiscountPercent?: number;
  shippingCharges?: number;
  otherCharges?: number;
  isRoundOffEnabled?: boolean;
  taxInclusive?: boolean;
}

export interface TaxEngineResult extends VoucherSummary {
  isInterState: boolean;
  companyState: string;
  partyState: string;
  itemDiscountsTotal: number;
  documentDiscountTotal: number;
  taxSlabs: Record<number, TaxSlabBreakdown>;
}

/**
 * Standard Indian GST state code to state name dictionary.
 */
export const GST_STATE_MAP: Record<string, string> = {
  '01': 'Jammu & Kashmir',
  '02': 'Himachal Pradesh',
  '03': 'Punjab',
  '04': 'Chandigarh',
  '05': 'Uttarakhand',
  '06': 'Haryana',
  '07': 'Delhi',
  '08': 'Rajasthan',
  '09': 'Uttar Pradesh',
  '10': 'Bihar',
  '11': 'Sikkim',
  '12': 'Arunachal Pradesh',
  '13': 'Nagaland',
  '14': 'Manipur',
  '15': 'Mizoram',
  '16': 'Tripura',
  '17': 'Meghalaya',
  '18': 'Assam',
  '19': 'West Bengal',
  '20': 'Jharkhand',
  '21': 'Odisha',
  '22': 'Chhattisgarh',
  '23': 'Madhya Pradesh',
  '24': 'Gujarat',
  '26': 'Dadra & Nagar Haveli and Daman & Diu',
  '27': 'Maharashtra',
  '29': 'Karnataka',
  '30': 'Goa',
  '31': 'Lakshadweep',
  '32': 'Kerala',
  '33': 'Tamil Nadu',
  '34': 'Puducherry',
  '35': 'Andaman & Nicobar Islands',
  '36': 'Telangana',
  '37': 'Andhra Pradesh',
  '38': 'Ladakh',
  '97': 'Other Territory',
};

/**
 * Extracts a 2-digit Indian GST state code from a GSTIN or state code string.
 */
export function extractStateCode(gstinOrCode?: string): string {
  if (!gstinOrCode) return '';
  const trimmed = gstinOrCode.trim();
  // If starts with 2 digits (e.g. 27AAAAA0000A1Z5)
  if (/^\d{2}/.test(trimmed)) {
    return trimmed.substring(0, 2);
  }
  return '';
}

/**
 * Resolves the full state name from a GSTIN or 2-digit state code.
 */
export function getStateNameFromGstin(gstinOrCode?: string): string {
  const code = extractStateCode(gstinOrCode);
  return GST_STATE_MAP[code] || '';
}

export function resolveItemTaxInclusive(
  item?: { tax_inclusive?: boolean; metadata?: Record<string, any> } | null,
  defaultTaxInclusive = false
): boolean {
  if (item?.tax_inclusive !== undefined) {
    return Boolean(item.tax_inclusive);
  }
  if (item?.metadata?.is_price_tax_inclusive !== undefined) {
    return Boolean(item.metadata.is_price_tax_inclusive);
  }
  return Boolean(defaultTaxInclusive);
}

/**
 * Computes live voucher financial slip totals including GST tax splits,
 * tax rate slabs, document discounts, freight, and auto round-off.
 */
export function computeVoucherSummary({
  items,
  party,
  companyGstin = '',
  companyStateCode = '',
  documentDiscountAmount = 0,
  documentDiscountPercent = 0,
  shippingCharges = 0,
  otherCharges = 0,
  isRoundOffEnabled = true,
  taxInclusive = false,
}: TaxEngineInput): TaxEngineResult {
  const companyState = companyStateCode || extractStateCode(companyGstin);
  const partyState = party?.state_code || extractStateCode(party?.gstin);

  // If both are present and differ, transaction is Inter-State (IGST)
  // Otherwise default to Intra-State (CGST + SGST)
  const isInterState = Boolean(companyState && partyState && companyState !== partyState);

  let subtotal = 0;
  let itemDiscountsTotal = 0;
  const taxSlabs: Record<number, TaxSlabBreakdown> = {};

  items.forEach((item) => {
    const qty = Number(item.quantity) || 0;
    const rate = Number(item.unit_price) || 0;
    const grossAmount = +(qty * rate).toFixed(2);

    let lineDiscount = 0;
    if (item.discount_amount && Number(item.discount_amount) > 0) {
      lineDiscount = Number(item.discount_amount);
    } else if (item.discount_percent && Number(item.discount_percent) > 0) {
      lineDiscount = +((grossAmount * Number(item.discount_percent)) / 100).toFixed(2);
    }

    const isInclusive = resolveItemTaxInclusive(item, taxInclusive);

    const grossAfterDisc = Math.max(0, +(grossAmount - lineDiscount).toFixed(2));
    const taxRate = Number(item.tax_percent) || 0;

    let taxableAmount: number;
    let taxAmount: number;

    if (isInclusive && taxRate > 0) {
      taxableAmount = +(grossAfterDisc / (1 + taxRate / 100)).toFixed(2);
      taxAmount = +(grossAfterDisc - taxableAmount).toFixed(2);
    } else {
      taxableAmount = grossAfterDisc;
      taxAmount = +((taxableAmount * taxRate) / 100).toFixed(2);
    }

    subtotal += taxableAmount;
    itemDiscountsTotal += lineDiscount;

    // Aggregate into tax rate slabs
    if (!taxSlabs[taxRate]) {
      taxSlabs[taxRate] = {
        rate: taxRate,
        taxableAmount: 0,
        taxAmount: 0,
        cgst: 0,
        sgst: 0,
        igst: 0,
      };
    }

    taxSlabs[taxRate].taxableAmount = +(taxSlabs[taxRate].taxableAmount + taxableAmount).toFixed(2);
    taxSlabs[taxRate].taxAmount = +(taxSlabs[taxRate].taxAmount + taxAmount).toFixed(2);

    if (isInterState) {
      taxSlabs[taxRate].igst = taxSlabs[taxRate].taxAmount;
      taxSlabs[taxRate].cgst = 0;
      taxSlabs[taxRate].sgst = 0;
    } else {
      const halfTax = +(taxSlabs[taxRate].taxAmount / 2).toFixed(2);
      taxSlabs[taxRate].cgst = halfTax;
      taxSlabs[taxRate].sgst = +(taxSlabs[taxRate].taxAmount - halfTax).toFixed(2);
      taxSlabs[taxRate].igst = 0;
    }
  });

  subtotal = +subtotal.toFixed(2);
  itemDiscountsTotal = +itemDiscountsTotal.toFixed(2);

  // Document-level discount (clamped to [0, subtotal])
  let documentDiscountTotal = 0;
  if (documentDiscountAmount > 0) {
    documentDiscountTotal = Number(documentDiscountAmount);
  } else if (documentDiscountPercent > 0) {
    documentDiscountTotal = +((subtotal * documentDiscountPercent) / 100).toFixed(2);
  }
  documentDiscountTotal = +Math.min(subtotal, Math.max(0, documentDiscountTotal)).toFixed(2);

  // Prorate document-level discount across tax slabs so taxable base and GST match post-discount value
  const docDiscountFactor = subtotal > 0 && documentDiscountTotal > 0
    ? Math.max(0, (subtotal - documentDiscountTotal) / subtotal)
    : 1;

  if (docDiscountFactor < 1) {
    const targetNetSubtotal = +(subtotal - documentDiscountTotal).toFixed(2);
    const slabList = Object.values(taxSlabs);
    let allocatedTaxable = 0;
    slabList.forEach((slab, idx) => {
      const adjustedTaxable =
        idx === slabList.length - 1
          ? +Math.max(0, targetNetSubtotal - allocatedTaxable).toFixed(2)
          : +Math.max(0, slab.taxableAmount * docDiscountFactor).toFixed(2);
      allocatedTaxable = +(allocatedTaxable + adjustedTaxable).toFixed(2);
      const adjustedTax = +((adjustedTaxable * slab.rate) / 100).toFixed(2);
      slab.taxableAmount = adjustedTaxable;
      slab.taxAmount = adjustedTax;
      if (isInterState) {
        slab.igst = adjustedTax;
        slab.cgst = 0;
        slab.sgst = 0;
      } else {
        const halfTax = +(adjustedTax / 2).toFixed(2);
        slab.cgst = halfTax;
        slab.sgst = +(adjustedTax - halfTax).toFixed(2);
        slab.igst = 0;
      }
    });
  }

  // Total tax from slabs
  let cgstTotal = 0;
  let sgstTotal = 0;
  let igstTotal = 0;
  let taxTotal = 0;

  Object.values(taxSlabs).forEach((slab) => {
    cgstTotal += slab.cgst;
    sgstTotal += slab.sgst;
    igstTotal += slab.igst;
    taxTotal += slab.taxAmount;
  });

  cgstTotal = +cgstTotal.toFixed(2);
  sgstTotal = +sgstTotal.toFixed(2);
  igstTotal = +igstTotal.toFixed(2);
  taxTotal = +taxTotal.toFixed(2);

  const totalDiscount = +(itemDiscountsTotal + documentDiscountTotal).toFixed(2);
  const freight = +(Number(shippingCharges) || 0).toFixed(2);
  const extraCharges = +(Number(otherCharges) || 0).toFixed(2);

  const unroundedTotal = +(subtotal - documentDiscountTotal + taxTotal + freight + extraCharges).toFixed(2);

  let grandTotal = unroundedTotal;
  let roundOff = 0;

  if (isRoundOffEnabled) {
    grandTotal = Math.round(unroundedTotal);
    roundOff = +(grandTotal - unroundedTotal).toFixed(2);
  }

  return {
    subtotal,
    discount_total: totalDiscount,
    itemDiscountsTotal,
    documentDiscountTotal,
    shipping_charges: freight,
    other_charges: extraCharges,
    tax_breakup: {
      cgst: cgstTotal,
      sgst: sgstTotal,
      igst: igstTotal,
    },
    tax_total: taxTotal,
    round_off: roundOff,
    grand_total: grandTotal,
    isInterState,
    companyState,
    partyState,
    taxSlabs,
  };
}
