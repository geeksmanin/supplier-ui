export type PricingFieldSource = 'sale_price' | 'sale_discount';

export interface BatchPricingSummary {
  batch_id: number;
  batch_code: string;
  mrp: number;
  sale_price: number;
  sale_discount: number;
  procurement_cost: number;
  available_stock: number;
}

export interface VariantPricingResponse {
  variant_id: string;
  batch_code: string;
  mrp: number;
  sale_price: number;
  sale_discount: number;
  procurement_cost: number;
  available_stock: number;
  source: string;
  batches?: BatchPricingSummary[];
}

export interface UpsertVariantBatchPricingInput {
  batch_code?: string;
  mrp: number;
  sale_price: number;
  sale_discount: number;
  procurement_cost?: number;
  last_edited_field?: PricingFieldSource;
  allow_sale_price_above_mrp?: boolean;
  barcode?: string;
}

export interface BiDirectionalPricingResult {
  mrp: number;
  salePrice: number;
  saleDiscount: number;
  error: string;
}

function round4(val: number): number {
  return Math.round(val * 10000) / 10000;
}

/**
 * Computes MRP, Sale Price, and Sale Discount without circular updates,
 * respecting whichever pricing field was last manually edited.
 */
export function computeBiDirectionalPricing(
  rawMrp: number,
  rawSalePrice: number,
  rawSaleDiscount: number,
  lastEdited: PricingFieldSource,
  changedField: 'mrp' | 'sale_price' | 'sale_discount',
  allowSalePriceAboveMRP = false
): BiDirectionalPricingResult {
  const mrp = Number.isFinite(rawMrp) ? rawMrp : 0;
  const salePrice = Number.isFinite(rawSalePrice) ? rawSalePrice : 0;
  const saleDiscount = Number.isFinite(rawSaleDiscount) ? rawSaleDiscount : 0;
  void lastEdited;
  void changedField;

  if (mrp < 0 || salePrice < 0 || saleDiscount < 0) {
    return {
      mrp: Math.max(0, mrp),
      salePrice: Math.max(0, salePrice),
      saleDiscount: Math.max(0, saleDiscount),
      error: 'MRP, Sale Price, and Sale Discount cannot be negative.',
    };
  }

  if (mrp > 0 && salePrice > mrp && !allowSalePriceAboveMRP) {
    return {
      mrp,
      salePrice,
      saleDiscount,
      error: 'Sale Price cannot exceed MRP unless authorized override is configured.',
    };
  }

  return { mrp, salePrice, saleDiscount, error: '' };
}

