import { apiClient, saveFormDraft, getFormDraft, UIRegistry } from '@geeksman/core-ui';

export interface MaxxPDTOData {
  ProductID: number;
  ProductName: string;
  ProductCode?: string | null;
  PrintName?: string;
  AliasName?: string;
  ProductType?: string;
  Packing?: string;
  PackingID?: number;
  UnitName?: string;
  UnitID?: number;
  CostRate: number;
  SalesRate: number;
  MinSalesRate: number;
  PurchaseRate: number;
  MRP: number;
  DiscountRate: number;
  SchemeRate: number;
  MaxDiscountRate: number;
  Remarks?: string;
  TaxRate: number;
  GSTRate: number;
  Unit: number;
  RateFor: number;
  AdditionalTaxRate: number;
  SurchargeRate: number;
  Stock: number;
  BranchStock: number;
  Tax1Rate: number; // SGST
  Tax2Rate: number; // CGST
  Tax3Rate: number;
  IGSTRate: number; // IGST
  HSNCodeID?: number;
  HSNCode?: string;
  TradingAccountID?: number;
  SalesAccountID?: number;
  PurchaseAccountID?: number;
}

const PDTO_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const STOCK_CACHE_TTL_MS = 5 * 60 * 1000;  // 5 minutes

interface CachedEntry<T> {
  data: T;
  timestamp: number;
}

let isMaxxEnabledMemo: boolean | null = null;
let lastStatusCheck = 0;

/**
 * Checks if MaxxERP integration is currently enabled
 */
export const checkMaxxStatus = async (): Promise<boolean> => {
  const now = Date.now();
  if (isMaxxEnabledMemo !== null && now - lastStatusCheck < 60000) {
    return isMaxxEnabledMemo;
  }
  try {
    const fetchStatus = UIRegistry.getPartyDataBridge().fetchMaxxSyncStatus;
    if (!fetchStatus) {
      isMaxxEnabledMemo = false;
      lastStatusCheck = now;
      return false;
    }
    const data = await fetchStatus();
    isMaxxEnabledMemo = !!data?.enabled;
    lastStatusCheck = now;
    return isMaxxEnabledMemo;
  } catch (err) {
    // If endpoint is not found or fails, default to false
    isMaxxEnabledMemo = false;
    lastStatusCheck = now;
    return false;
  }
};

/**
 * Fetches PDTO (pricing, rates, taxes, HSN) for a product with IndexedDB caching
 */
export const fetchMaxxPDTO = async (
  productId: number | string,
  accountId?: number | string,
  force: boolean = false
): Promise<MaxxPDTOData | null> => {
  const numProductID = Number(productId);
  if (!numProductID || isNaN(numProductID) || numProductID <= 0) {
    return null;
  }

  const numAccountID = accountId ? Number(accountId) : 0;
  const cacheKey = `maxx_pdto_${numProductID}_${isNaN(numAccountID) ? 0 : numAccountID}`;

  if (!force) {
    try {
      const draft = await getFormDraft<CachedEntry<MaxxPDTOData>>(cacheKey);
      if (draft?.data && Date.now() - draft.data.timestamp < PDTO_CACHE_TTL_MS) {
        return draft.data.data;
      }
    } catch (e) {
      console.warn('Error reading PDTO from IndexedDB:', e);
    }
  }

  try {
    const res = await apiClient.post('/integrations/sync/maxxerp/products/pdto', {
      product_id: numProductID,
      account_id: isNaN(numAccountID) ? 0 : numAccountID,
    });

    const raw = res.data?.data;
    if (!raw) return null;

    // Helper to safely unwrap null-wrapped or direct values
    const getVal = (v: any, def: any = 0) => {
      if (v === null || v === undefined) return def;
      if (typeof v === 'object') {
        if ('Float64' in v && v.Valid) return v.Float64;
        if ('Int64' in v && v.Valid) return v.Int64;
        if ('String' in v && v.Valid) return v.String;
        if ('Bool' in v && v.Valid) return v.Bool;
      }
      return v;
    };

    const pdto: MaxxPDTOData = {
      ProductID: Number(getVal(raw.ProductID, numProductID)),
      ProductName: String(getVal(raw.ProductName, '')),
      ProductCode: getVal(raw.ProductCode, null),
      PrintName: String(getVal(raw.PrintName, '')),
      AliasName: String(getVal(raw.AliasName, '')),
      ProductType: String(getVal(raw.ProductType, 'GENERAL')),
      Packing: String(getVal(raw.Packing, '')),
      PackingID: Number(getVal(raw.PackingID, 0)),
      UnitName: String(getVal(raw.UnitName, '')),
      UnitID: Number(getVal(raw.UnitID, 0)),
      CostRate: Number(getVal(raw.CostRate, 0)),
      SalesRate: Number(getVal(raw.SalesRate, 0)),
      MinSalesRate: Number(getVal(raw.MinSalesRate, 0)),
      PurchaseRate: Number(getVal(raw.PurchaseRate, 0)),
      MRP: Number(getVal(raw.MRP, 0)),
      DiscountRate: Number(getVal(raw.DiscountRate, 0)),
      SchemeRate: Number(getVal(raw.SchemeRate, 0)),
      MaxDiscountRate: Number(getVal(raw.MaxDiscountRate, 0)),
      Remarks: String(getVal(raw.Remarks, '')),
      TaxRate: Number(getVal(raw.TaxRate, 0)),
      GSTRate: Number(getVal(raw.GSTRate, 0)),
      Unit: Number(getVal(raw.Unit, 1)),
      RateFor: Number(getVal(raw.RateFor, 1)),
      AdditionalTaxRate: Number(getVal(raw.AdditionalTaxRate, 0)),
      SurchargeRate: Number(getVal(raw.SurchargeRate, 0)),
      Stock: Number(getVal(raw.Stock, 0)),
      BranchStock: Number(getVal(raw.BranchStock, 0)),
      Tax1Rate: Number(getVal(raw.Tax1Rate, 0)),
      Tax2Rate: Number(getVal(raw.Tax2Rate, 0)),
      Tax3Rate: Number(getVal(raw.Tax3Rate, 0)),
      IGSTRate: Number(getVal(raw.IGSTRate, 0)),
      HSNCodeID: Number(getVal(raw.HSNCodeID, 0)),
      HSNCode: String(getVal(raw.HSNCode, '')),
      TradingAccountID: Number(getVal(raw.TradingAccountID, 0)),
      SalesAccountID: Number(getVal(raw.SalesAccountID, 0)),
      PurchaseAccountID: Number(getVal(raw.PurchaseAccountID, 0)),
    };

    // Save to IndexedDB
    await saveFormDraft(cacheKey, { data: pdto, timestamp: Date.now() });
    return pdto;
  } catch (err) {
    console.error(`Failed to fetch Maxx PDTO for product ${productId}:`, err);
    return null;
  }
};

/**
 * Fetches real-time available product stock from MaxxERP with IndexedDB caching
 */
export const fetchMaxxStock = async (
  productId: number | string,
  force: boolean = false
): Promise<number | null> => {
  const numProductID = Number(productId);
  if (!numProductID || isNaN(numProductID) || numProductID <= 0) {
    return null;
  }

  const cacheKey = `maxx_stock_${numProductID}`;

  if (!force) {
    try {
      const draft = await getFormDraft<CachedEntry<number>>(cacheKey);
      if (draft?.data && Date.now() - draft.data.timestamp < STOCK_CACHE_TTL_MS) {
        return draft.data.data;
      }
    } catch (e) {
      console.warn('Error reading Stock from IndexedDB:', e);
    }
  }

  try {
    const res = await apiClient.post('/integrations/sync/maxxerp/products/stock', {
      product_id: numProductID,
    });

    const stock = typeof res.data?.data?.stock === 'number' ? res.data.data.stock : parseFloat(res.data?.data?.stock) || 0;
    await saveFormDraft(cacheKey, { data: stock, timestamp: Date.now() });
    return stock;
  } catch (err) {
    console.error(`Failed to fetch Maxx Stock for product ${productId}:`, err);
    return null;
  }
};

export interface OrderItemVerificationTarget {
  itemIndex: number;
  itemName: string;
  sku: string;
  externalId: number | string;
  enteredRate: number;
  orderQty: number;
}

export interface VerificationDiscrepancyReport {
  hasDiscrepancies: boolean;
  rateMismatches: Array<{
    itemIndex: number;
    itemName: string;
    sku: string;
    enteredRate: number;
    liveRate: number;
    diff: number;
  }>;
  stockShortages: Array<{
    itemIndex: number;
    itemName: string;
    sku: string;
    orderQty: number;
    liveStock: number;
    shortage: number;
  }>;
  livePdtoMap: Record<string, MaxxPDTOData>;
  liveStockMap: Record<string, number>;
}

/**
 * Pre-Order Placement Double-Verification Gate
 * Runs parallel verification against MaxxERP for all items linked with an external product ID.
 */
export const verifySalesOrderItems = async (
  items: OrderItemVerificationTarget[],
  accountId?: number | string
): Promise<VerificationDiscrepancyReport> => {
  const report: VerificationDiscrepancyReport = {
    hasDiscrepancies: false,
    rateMismatches: [],
    stockShortages: [],
    livePdtoMap: {},
    liveStockMap: {},
  };

  const isEnabled = await checkMaxxStatus();
  if (!isEnabled) {
    return report;
  }

  const validTargets = items.filter((it) => {
    const num = Number(it.externalId);
    return !isNaN(num) && num > 0;
  });

  if (validTargets.length === 0) {
    return report;
  }

  // Fetch PDTO and Stock fresh (force=true) concurrently
  await Promise.all(
    validTargets.map(async (target) => {
      const pId = Number(target.externalId);
      const [pdto, stock] = await Promise.all([
        fetchMaxxPDTO(pId, accountId, true),
        fetchMaxxStock(pId, true),
      ]);

      if (pdto) {
        report.livePdtoMap[String(pId)] = pdto;
        // Check rate mismatch (if live sales rate is non-zero and differs by more than 0.01)
        if (pdto.SalesRate > 0 && Math.abs(pdto.SalesRate - target.enteredRate) > 0.01) {
          report.rateMismatches.push({
            itemIndex: target.itemIndex,
            itemName: target.itemName,
            sku: target.sku,
            enteredRate: target.enteredRate,
            liveRate: pdto.SalesRate,
            diff: pdto.SalesRate - target.enteredRate,
          });
        }
      }

      if (stock !== null) {
        report.liveStockMap[String(pId)] = stock;
        // Check stock shortage
        if (stock < target.orderQty) {
          report.stockShortages.push({
            itemIndex: target.itemIndex,
            itemName: target.itemName,
            sku: target.sku,
            orderQty: target.orderQty,
            liveStock: stock,
            shortage: target.orderQty - stock,
          });
        }
      }
    })
  );

  report.hasDiscrepancies = report.rateMismatches.length > 0 || report.stockShortages.length > 0;
  return report;
};
