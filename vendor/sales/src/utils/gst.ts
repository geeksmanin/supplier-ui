export interface GSTBreakdown {
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  totalTaxRate: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalTaxAmount: number;
  totalAmount: number;
}

const round2 = (v: number): number => Math.round(v * 100) / 100;

/**
 * Centralised GST rate normaliser & breakdown calculator matching backend `models.ComputeGSTBreakdown`.
 * - Fixes doubled intra-state rates (e.g. 18% CGST + 18% SGST = 36% -> 9% + 9% = 18%).
 * - Defaults to 18% GST (9% CGST + 9% SGST) when all rates are <= 0.
 */
export function computeGSTBreakdown(
  subtotal: number,
  cgstRateRaw?: number,
  sgstRateRaw?: number,
  igstRateRaw?: number
): GSTBreakdown {
  let cgst = Number(cgstRateRaw) || 0;
  let sgst = Number(sgstRateRaw) || 0;
  let igst = Number(igstRateRaw) || 0;

  if (igst > 0) {
    cgst = 0;
    sgst = 0;
  } else {
    if (cgst > 0 && sgst > 0 && cgst === sgst && cgst + sgst > 28) {
      cgst = cgst / 2;
      sgst = sgst / 2;
    }
    if (cgst <= 0 && sgst <= 0) {
      cgst = 9;
      sgst = 9;
    }
  }

  cgst = round2(cgst);
  sgst = round2(sgst);
  igst = round2(igst);

  const cgstAmount = round2(subtotal * (cgst / 100));
  const sgstAmount = round2(subtotal * (sgst / 100));
  const igstAmount = round2(subtotal * (igst / 100));
  const totalTaxRate = round2(cgst + sgst + igst);
  const totalTaxAmount = round2(cgstAmount + sgstAmount + igstAmount);
  const totalAmount = round2(subtotal + totalTaxAmount);

  return {
    cgstRate: cgst,
    sgstRate: sgst,
    igstRate: igst,
    totalTaxRate,
    cgstAmount,
    sgstAmount,
    igstAmount,
    totalTaxAmount,
    totalAmount,
  };
}
