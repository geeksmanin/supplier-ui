import { useState, useCallback, useEffect, useRef } from 'react';
import { apiClient, fetchLocationsList } from '@geeksman/core-ui';
import { fetchCatalogueVariants, fetchCatalogueVariantById } from '@geeksman/catalogue';
import { subscribeStockUpdate } from '../utils/inventorySSEClient';
import { openInventoryDB } from '../utils/inventoryDB';
import { parsePackingString, postStockMovementApi } from './useStockAssistant';
import { fetchStockSummary, fetchStocksList, fetchLiveStockLedgers } from './useInventoryStock';

const requestInventoryApi = <T = any>(
  method: 'get' | 'put',
  pathSegments: string[],
  configOrBody?: any,
  config?: any
): Promise<T> => {
  const url = '/' + pathSegments.join('/');
  if (method === 'put') {
    return (apiClient as any).put(url, configOrBody, config);
  }
  return (apiClient as any).get(url, configOrBody);
};

export const resolveItemUnit = (item: any): string => {
  if (!item) return 'Units';
  let u = item.unit || item.base_unit || item.unit_name || item.UnitName || item.BaseUnit || item.uom || item.UOM || item.Unit?.name || item.Unit?.code || item.product?.unit || item.Product?.unit || item.DrugName || item.drug_name || '';
  if (u && typeof u === 'string' && u.toLowerCase() !== 'units') {
    return u;
  }
  const packingsSrc = item.packings || item.product?.packings || item.Product?.packings;
  const pStr = (typeof packingsSrc === 'string' ? packingsSrc : '') || item.packing || item.Packing || item.custom_fields?.Packing || '';
  if (pStr) {
    const parsed = parsePackingString(pStr);
    if (parsed.baseUnit && parsed.baseUnit.toLowerCase() !== 'units') {
      return parsed.baseUnit;
    }
  }
  if (Array.isArray(packingsSrc) && packingsSrc.length > 0) {
    const basePack = packingsSrc.find((p: any) => Number(p.size) === 1) || packingsSrc.find((p: any) => p.is_default) || packingsSrc[0];
    if (basePack?.name && basePack.name.toLowerCase() !== 'units') {
      if (basePack.name.includes('/')) {
        const parsedSlash = parsePackingString(basePack.name);
        if (parsedSlash.baseUnit && parsedSlash.baseUnit.toLowerCase() !== 'units') {
          return parsedSlash.baseUnit;
        }
      }
      return basePack.name;
    }
  }
  return u && typeof u === 'string' && u.trim() ? u : 'Units';
};

export type StockStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';

export interface AgentProductItem {
  id: string | number;
  variant_id: string | number;
  variant_name: string;
  sku_code: string;
  barcode?: string;
  barcodes?: string[];
  available_quantity: number;
  on_hand_quantity: number;
  reserved_quantity: number;
  damaged_quantity: number;
  status: StockStatus;
  unit?: string;
  base_unit?: string;
  unit_name?: string;
  image_path?: string;
  sale_price?: number;
  mrp?: number;
  total_value?: number;
  is_batch_tracking_enabled?: boolean;
  packings?: Array<{ name: string; size: number; is_default?: boolean }>;
}

export interface AgentLedgerEntry {
  id: string | number;
  variant_id?: string | number;
  voucher_id: string | number;
  voucher_number: string;
  voucher_type: string;
  transaction_date: string;
  entry_type: 'DEBIT' | 'CREDIT';
  quantity: number;
  running_balance: number;
  batch_code?: string;
  narration?: string;
  photos?: string[];
  balance_photos?: string[];
  operation?: string;
  recorded_by?: string;
  client_msg_id?: string;
  metadata?: any;
  location_id?: string;
  location_name?: string;
  destination_location_id?: string;
  destination_location_name?: string;
}

export interface AgentBatchItem {
  id: string | number;
  batch_code: string;
  entity_id: string | number;
  available_quantity: number;
  manufacturing_date?: string | null;
  expiry_date?: string | null;
}

export interface AgentLocation {
  id: string;
  code: string;
  name: string;
  business_code?: string;
  parent_id?: string | null;
  role?: string;
  is_sellable?: boolean;
}

export interface LocationStockBreakdown {
  location_id: string;
  location_name: string;
  role: string;
  balance: number;
  batches?: Array<{
    batch_code: string;
    batch_id?: number | string;
    quantity: number;
  }>;
}

export interface StockBreakdownResponse {
  variant_id: string;
  storage: number;
  gate_entry: number;
  qc_quarantine: number;
  reserved: number;
  damaged: number;
  total_stock: number;
  locations: Record<string, LocationStockBreakdown>;
  category_batches?: Record<string, Array<{
    batch_code: string;
    batch_id?: number | string;
    quantity: number;
  }>>;
}

export interface AgentStockSettings {
  branch_code: string;
  allowed_root_warehouse_ids: string[];
  default_storage_location_id?: string;
  default_gate_location_id?: string;
  default_qc_location_id?: string;
  default_reserved_location_id?: string;
  default_damaged_location_id?: string;
  is_photo_mandatory?: boolean;
  is_balance_photo_mandatory?: boolean;
  is_reference_mandatory?: boolean;
  is_narration_mandatory?: boolean;
  stock_in_ref_placeholder?: string;
  stock_in_narration_placeholder?: string;
  stock_out_ref_placeholder?: string;
  stock_out_narration_placeholder?: string;
  transfer_ref_placeholder?: string;
  transfer_narration_placeholder?: string;
  only_default_location_allowed?: boolean;
  image_max_size_kb?: number;
  image_format?: string;
}

export interface StockMovementPayload {
  operation: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER';
  variant_id: string;
  quantity: number;
  location_id?: string;
  location_name?: string;
  destination_location_id?: string;
  destination_location_name?: string;
  batch_code?: string;
  reference_number?: string;
  narration?: string;
  photos?: string[];
  balance_photos?: string[];
  item_name?: string;
  sku_code?: string;
  unit?: string;
  unit_name?: string;
  client_msg_id?: string;
  transaction_date?: string;
}

export function useInventoryAgent() {
  const [products, setProducts] = useState<AgentProductItem[]>([]);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(false);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [productsError, setProductsError] = useState<string | null>(null);

  const [page, setPage] = useState<number>(1);
  const [totalResults, setTotalResults] = useState<number>(0);
  const [hasMore, setHasMore] = useState<boolean>(false);

  const [locations, setLocations] = useState<AgentLocation[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<string>('');

  const [selectedProduct, setSelectedProduct] = useState<AgentProductItem | null>(null);
  const [drilldownOpen, setDrilldownOpen] = useState<boolean>(false);

  const [activeDrilldownTab, setActiveDrilldownTab] = useState<'all_entries' | 'batch_stock' | 'batch_entries'>('all_entries');
  const [selectedBatchCode, setSelectedBatchCode] = useState<string>('');

  const [ledgerEntries, setLedgerEntries] = useState<AgentLedgerEntry[]>([]);
  const [loadingLedger, setLoadingLedger] = useState<boolean>(false);
  const [ledgerError, setLedgerError] = useState<string | null>(null);

  const [batches, setBatches] = useState<AgentBatchItem[]>([]);
  const [loadingBatches, setLoadingBatches] = useState<boolean>(false);
  const [batchesError, setBatchesError] = useState<string | null>(null);

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const isMountedRef = useRef(true);
  const currentSearchRef = useRef<string>('');
  const currentLocationRef = useRef<string>('');
  const locationsRef = useRef<AgentLocation[]>([]);
  const loadSeqRef = useRef<number>(0);
  const loadAbortRef = useRef<AbortController | null>(null);
  const stockMapCacheRef = useRef<
    Record<string, { stockMap: Record<string, number>; grandStockUnits: number; fetchedAt: number }>
  >({});
  const stockFetchInFlightRef = useRef<Record<string, Promise<void> | undefined>>({});
  const productsErrorRef = useRef<string | null>(null);
  productsErrorRef.current = productsError;

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      loadSeqRef.current += 1;
      loadAbortRef.current?.abort();
    };
  }, []);

  // Fetch Locations
  const loadLocations = useCallback(async () => {
    try {
      const raw = await fetchLocationsList({ limit: 1000 });
      if (Array.isArray(raw)) {
        const mapped: AgentLocation[] = raw.map((l: any) => ({
          id: String(l.id || l.code || ''),
          code: String(l.code || l.id || ''),
          name: String(l.name || l.code || l.id || 'Warehouse'),
          business_code: l.business_code || (typeof l.Audit === 'object' && l.Audit?.BusinessCode?.String) || '',
          parent_id: l.parent_id?.String || l.parent_id || null,
          role: String(l.role || l.Role || ''),
          is_sellable: Boolean(l.is_sellable ?? l.IsSellable),
        }));
        locationsRef.current = mapped;
        if (isMountedRef.current) {
          setLocations(mapped);
        }
        return mapped;
      } else {
        if (isMountedRef.current) {
          setLocations([]);
        }
        return [];
      }
    } catch (err) {
      console.warn('Failed to load locations for stock agent', err);
      if (isMountedRef.current) {
        setLocations([]);
      }
      return [];
    }
  }, []);

  const [totalStockUnits, setTotalStockUnits] = useState<number>(0);
  const [totalStockValue, setTotalStockValue] = useState<number>(0);

  const refreshStockSummaryInBackground = useCallback((locationId: string, forceRefresh = false) => {
    const locKey = locationId || '__all__';
    const cached = stockMapCacheRef.current[locKey];
    const STOCK_CACHE_TTL_MS = 60_000;
    if (!forceRefresh && cached && Date.now() - cached.fetchedAt < STOCK_CACHE_TTL_MS) {
      return;
    }
    if (stockFetchInFlightRef.current[locKey]) {
      return;
    }

    const stockParams: Record<string, any> = { category: 'LOCATIONS' };
    if (locationId) {
      stockParams.account_code = locationId.startsWith('LOC-') ? locationId : 'LOC-' + locationId;
    }

    const task = Promise.all([
      fetchStockSummary(stockParams).catch(() => null),
      fetchStocksList({ limit: 1000 }).catch(() => null),
    ])
      .then(([stockRes, fallbackStockRes]) => {
        if (!isMountedRef.current) return;
        const stockMap: Record<string, number> = {};
        let grandStockUnits = 0;

        const summaries: any[] = Array.isArray(stockRes?.data?.data) ? stockRes.data.data : [];
        for (const s of summaries) {
          const vId = String(s.variant_id || s.item_id || '');
          if (vId) {
            const net = Number(s.net_balance || 0);
            stockMap[vId] = (stockMap[vId] || 0) + net;
            if (net > 0) grandStockUnits += net;
          }
        }

        const legacyStocks: any[] = Array.isArray(fallbackStockRes?.data?.data) ? fallbackStockRes.data.data : [];
        for (const ls of legacyStocks) {
          const vId = String(ls.variant_id || ls.inventory_item_id || '');
          if (vId && stockMap[vId] === undefined) {
            const avail = Number(ls.available_quantity || ls.current_stock || 0);
            stockMap[vId] = avail;
            if (avail > 0) grandStockUnits += avail;
          }
        }

        stockMapCacheRef.current[locKey] = {
          stockMap,
          grandStockUnits,
          fetchedAt: Date.now(),
        };

        if (currentLocationRef.current !== locationId) return;

        setProducts((prev) =>
          prev.map((item) => {
            const vId = String(item.variant_id || item.id || '');
            const stock = Math.max(0, Number(stockMap[vId] ?? 0));
            const status: StockStatus = stock > 10 ? 'IN_STOCK' : stock > 0 ? 'LOW_STOCK' : 'OUT_OF_STOCK';
            const unitRate = item.sale_price ?? item.mrp ?? 0;
            return {
              ...item,
              available_quantity: stock,
              on_hand_quantity: stock,
              status,
              total_value: stock * unitRate,
            };
          })
        );
        if (grandStockUnits > 0) {
          setTotalStockUnits(grandStockUnits);
        }
      })
      .finally(() => {
        delete stockFetchInFlightRef.current[locKey];
      });

    stockFetchInFlightRef.current[locKey] = task;
  }, []);

  // Fetch Products & Live Stock (Paints catalogue search results immediately; fetches stock summary in parallel without blocking)
  const loadProducts = useCallback(async (searchQuery = '', locationId = '', pageNumber = 1, append = false, forceRefresh = false) => {
    currentSearchRef.current = searchQuery;
    currentLocationRef.current = locationId;

    loadAbortRef.current?.abort();
    const controller = new AbortController();
    loadAbortRef.current = controller;
    const reqSeq = ++loadSeqRef.current;

    if (append) {
      setLoadingMore(true);
    } else {
      setLoadingProducts(true);
      setProductsError(null);
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      if (isMountedRef.current && reqSeq === loadSeqRef.current) {
        setIsOnline(false);
        setProductsError('Waiting for network connection...');
        setLoadingProducts(false);
        setLoadingMore(false);
      }
      return;
    }

    try {
      const catalogParams: Record<string, any> = {
        page: pageNumber,
        limit: 50,
      };
      if (searchQuery.trim()) {
        catalogParams.search = searchQuery.trim();
      }

      const locKey = locationId || '__all__';
      // Kick off stock summary fetch in parallel without blocking search results painting
      refreshStockSummaryInBackground(locationId, forceRefresh);

      const catData = await fetchCatalogueVariants(catalogParams);

      if (reqSeq !== loadSeqRef.current || controller.signal.aborted) {
        return;
      }

      if (catData) {
        const rawVariants = catData.data || [];
        const variantsList: any[] = Array.isArray(rawVariants) ? rawVariants : [];
        const pagination = catData.pagination_data || {};
        const curPage = Number(pagination.current_page || pageNumber);
        const perPage = Number(pagination.per_page || 50);
        const total = Number(pagination.total_results || variantsList.length);

        const cachedStock = stockMapCacheRef.current[locKey];
        const stockMap: Record<string, number> = cachedStock ? cachedStock.stockMap : {};
        const grandStockUnits = cachedStock ? cachedStock.grandStockUnits : 0;

        const formatted: AgentProductItem[] = variantsList.map((v: any) => {
          const vId = String(v.id || v.variant_id || '');
          const stock = Math.max(0, Number(stockMap[vId] ?? 0));

          let status: StockStatus = 'OUT_OF_STOCK';
          if (stock > 10) {
            status = 'IN_STOCK';
          } else if (stock > 0) {
            status = 'LOW_STOCK';
          }

          const image = (Array.isArray(v.image_paths) && v.image_paths.length > 0)
            ? v.image_paths[0]
            : (Array.isArray(v.media_paths) && v.media_paths.length > 0
                ? v.media_paths[0]
                : (Array.isArray(v.product?.image_paths) && v.product.image_paths.length > 0
                    ? v.product.image_paths[0]
                    : v.image_path || v.product_image_path || v.image_url || v.thumbnail || undefined));

          const salePrice = v.sale_price !== undefined ? Number(v.sale_price) : undefined;
          const mrp = v.mrp !== undefined ? Number(v.mrp) : undefined;
          const unitRate = salePrice ?? mrp ?? 0;
          const totalVal = stock * unitRate;

          // Resolve base unit name (prefer actual product base unit over packaging)
          const unitName = resolveItemUnit(v);

          const rawBarcodes: string[] = Array.isArray(v.barcodes)
            ? v.barcodes
            : v.barcode
              ? [v.barcode]
              : [];
          const primaryBarcode = rawBarcodes.length > 0 ? rawBarcodes[0] : (v.barcode || undefined);

          return {
            id: vId,
            variant_id: vId,
            variant_name: v.name || v.variant_name || `Variant #${vId}`,
            sku_code: v.sku_code || '',
            barcode: primaryBarcode,
            barcodes: rawBarcodes,
            available_quantity: stock,
            on_hand_quantity: stock,
            reserved_quantity: Number(v.reserved_quantity || 0),
            damaged_quantity: Number(v.damaged_quantity || 0),
            status,
            unit: v.unit || v.base_unit || unitName,
            base_unit: v.base_unit || v.unit || unitName,
            unit_name: unitName,
            image_path: image,
            sale_price: salePrice,
            mrp: mrp,
            total_value: totalVal,
            is_batch_tracking_enabled: Boolean(v.is_batch_tracking_enabled),
            packings: Array.isArray(v.packings)
              ? v.packings.map((p: any) => ({
                name: p.name || 'Pack',
                size: Number(p.size) > 0 ? Number(p.size) : 1,
                is_default: Boolean(p.is_default),
              }))
              : [],
          };
        });

        const qTrim = searchQuery.trim().toLowerCase();
        let rankedFormatted = formatted;
        if (qTrim) {
          const normToken = (s: string) => (s || '').toLowerCase().replace(/[\s\-_./]/g, '');
          const qNorm = normToken(qTrim);

          const exactSkuMatches: AgentProductItem[] = [];
          const exactBarcodeMatches: AgentProductItem[] = [];
          const fuzzyNameMatches: AgentProductItem[] = [];
          const otherMatches: AgentProductItem[] = [];

          for (const it of formatted) {
            const sku = (it.sku_code || '').trim().toLowerCase();
            const bCodes = it.barcodes && it.barcodes.length > 0 ? it.barcodes : it.barcode ? [it.barcode] : [];
            const nameNorm = normToken(it.variant_name);

            if (sku === qTrim) {
              exactSkuMatches.push(it);
            } else if (bCodes.some((b) => normToken(b) === qNorm || normToken(b).includes(qNorm))) {
              exactBarcodeMatches.push(it);
            } else if (nameNorm.includes(qNorm)) {
              fuzzyNameMatches.push(it);
            } else {
              otherMatches.push(it);
            }
          }
          rankedFormatted = [...exactSkuMatches, ...exactBarcodeMatches, ...fuzzyNameMatches, ...otherMatches];
        }

        // Compute aggregated view values
        const currentViewUnits = rankedFormatted.reduce((acc, it) => acc + (it.available_quantity || 0), 0);
        const currentViewValue = rankedFormatted.reduce((acc, it) => acc + (it.total_value || 0), 0);

        if (isMountedRef.current) {
          if (append) {
            setProducts((prev) => [...prev, ...rankedFormatted]);
            setTotalStockUnits((prev) => prev + currentViewUnits);
            setTotalStockValue((prev) => prev + currentViewValue);
          } else {
            setProducts(rankedFormatted);
            setTotalStockUnits(grandStockUnits > 0 ? grandStockUnits : currentViewUnits);
            setTotalStockValue(currentViewValue);
          }
          setPage(curPage);
          setTotalResults(total);
          setHasMore(curPage * perPage < total);
        }
      } else {
        if (isMountedRef.current) {
          const offline = typeof navigator !== 'undefined' && !navigator.onLine;
          setProductsError(
            offline
              ? 'Waiting for network connection...'
              : 'Network error — unable to reach server. Please check your connection.'
          );
        }
      }
    } catch (err: any) {
      if (
        reqSeq !== loadSeqRef.current ||
        controller.signal.aborted ||
        err?.name === 'CanceledError' ||
        err?.name === 'AbortError' ||
        err?.code === 'ERR_CANCELED'
      ) {
        return;
      }
      if (isMountedRef.current) {
        const offline = typeof navigator !== 'undefined' && !navigator.onLine;
        const isNetErr =
          offline ||
          !err?.response ||
          err?.code === 'ERR_NETWORK' ||
          /network|failed to fetch|timeout|econnrefused/i.test(String(err?.message || ''));
        setProductsError(
          offline
            ? 'Waiting for network connection...'
            : isNetErr
              ? 'Network error — unable to reach server. Please check your connection.'
              : err?.response?.data?.message || err?.message || 'Failed to load catalogue stock'
        );
      }
    } finally {
      if (isMountedRef.current && reqSeq === loadSeqRef.current && !controller.signal.aborted) {
        setLoadingProducts(false);
        setLoadingMore(false);
      }
    }
  }, []);

  const loadMoreProducts = useCallback(() => {
    if (loadingMore || !hasMore) return;
    const nextPage = page + 1;
    loadProducts(currentSearchRef.current, currentLocationRef.current, nextPage, true);
  }, [loadingMore, hasMore, page, loadProducts]);

  // Fetch Ledger Entries for a Product
  const loadLedgerEntries = useCallback(async (variantId: string | number, batchCode = '', locationId = '') => {
    if (!variantId) return;
    setLoadingLedger(true);
    setLedgerError(null);
    try {
      const params: Record<string, any> = {
        variant_id: String(variantId),
        limit: 200,
        category: 'LOCATIONS',
      };
      if (batchCode) {
        params.batch_code = batchCode;
      }
      if (locationId) {
        params.account_code = locationId;
      }

      const res = await fetchLiveStockLedgers(params);

      const raw = res?.data?.data || res?.data || [];
      const list: any[] = Array.isArray(raw) ? raw : [];

      // Calculate running balance chronologically (oldest -> newest).
      // Backend returns entries in descending order (newest first).
      const chronological = [...list].reverse();
      let running = 0;
      const balanceMap = new Map<any, number>();
      chronological.forEach((e) => {
        const qty = Number(e.quantity || e.amount || 0);
        const entryType = (e.entry_type || 'DEBIT').toUpperCase() as 'DEBIT' | 'CREDIT';
        if (entryType === 'DEBIT') {
          running += qty;
        } else {
          running -= qty;
        }
        balanceMap.set(e, running);
      });

      let formatted: AgentLedgerEntry[] = list.map((e: any, idx: number) => {
        const qty = Number(e.quantity || e.amount || 0);
        const entryType = (e.entry_type || 'DEBIT').toUpperCase() as 'DEBIT' | 'CREDIT';
        const entryRunningBalance = balanceMap.has(e) ? balanceMap.get(e)! : running;

        const meta = e.metadata || {};
        const photos = Array.isArray(meta.photos)
          ? meta.photos
          : (typeof meta.photos === 'string' ? [meta.photos] : []);
        const balancePhotos = Array.isArray(meta.balance_photos)
          ? meta.balance_photos
          : (Array.isArray((e as any).balance_photos)
            ? (e as any).balance_photos
            : (Array.isArray(meta.balance_stock_proof) ? meta.balance_stock_proof : []));
        const narration = e.narration || meta.narration || '';
        const operation = meta.operation || (entryType === 'DEBIT' ? 'STOCK_IN' : 'STOCK_OUT');
        const recordedBy = meta.recorded_by || meta.user_name || '';
        const clientMsgId = e.client_msg_id || meta.client_msg_id || '';
        const vchNumber = e.voucher_number || meta.voucher_number || (e.voucher_id ? `VCH-${e.voucher_id}` : `VCH-${e.id || idx}`);

        const locId = e.location_id || meta.location_id || '';
        const locName = e.location_name || meta.location_name || locationsRef.current.find((l) => l.id === locId)?.name || '';
        const destLocId = e.destination_location_id || meta.destination_location_id || '';
        const destLocName = e.destination_location_name || meta.destination_location_name || locationsRef.current.find((l) => l.id === destLocId)?.name || '';

        return {
          id: e.id || `${variantId}-${idx}`,
          variant_id: e.variant_id || variantId,
          voucher_id: e.voucher_id || e.id || '',
          voucher_number: vchNumber,
          voucher_type: e.voucher_type || operation,
          transaction_date: e.transaction_date || e.created_at || new Date().toISOString(),
          entry_type: entryType,
          quantity: qty,
          running_balance: e.running_balance !== undefined ? Number(e.running_balance) : entryRunningBalance,
          batch_code: e.batch_code || 'DEFAULT',
          narration,
          photos,
          balance_photos: balancePhotos,
          operation,
          recorded_by: recordedBy,
          client_msg_id: clientMsgId,
          metadata: meta,
          location_id: locId || undefined,
          location_name: locName || undefined,
          destination_location_id: destLocId || undefined,
          destination_location_name: destLocName || undefined,
        };
      });

      if (isMountedRef.current) {
        setLedgerEntries(formatted);
      }
    } catch (err: any) {
      console.warn('Failed to fetch ledger entries for item', err);
      if (isMountedRef.current) {
        const offline = typeof navigator !== 'undefined' && !navigator.onLine;
        setLedgerError(
          offline
            ? 'Waiting for network connection...'
            : 'Network error — could not load ledger history.'
        );
        setLedgerEntries([]);
      }
    } finally {
      if (isMountedRef.current) {
        setLoadingLedger(false);
      }
    }
  }, []);

  // Record Stock In / Stock Out Movement
  const recordStockMovement = useCallback(async (payload: StockMovementPayload) => {
    try {
      const res = await postStockMovementApi(payload);
      if (!res || (typeof res.status === 'number' && res.status >= 400) || res?.data?.success === false) {
        return {
          success: false,
          error: res?.data?.message || res?.data?.error || 'Stock movement request failed',
        };
      }

      const rawData = res?.data?.data ?? res?.data ?? {};
      const authoritativeStock = (typeof rawData?.new_stock === 'number')
        ? rawData.new_stock
        : (typeof rawData?.running_balance === 'number' ? rawData.running_balance : undefined);

      const resData = {
        voucher_id: rawData?.voucher_id || `vch-opt-${Date.now()}`,
        voucher_number: rawData?.voucher_number || `VCH-MOV-${Date.now().toString().slice(-6)}`,
        photos: rawData?.photos || payload.photos || [],
        balance_photos: rawData?.balance_photos || payload.balance_photos || [],
        location_id: rawData?.location_id || payload.location_id,
        location_name: rawData?.location_name || payload.location_name,
        reference_number: rawData?.reference_number || payload.reference_number,
        new_stock: authoritativeStock,
        running_balance: authoritativeStock,
      };
      const moveQty = Number(payload.quantity || 0);
      let diff = 0;
      if (payload.operation === 'STOCK_IN') {
        diff = moveQty;
      } else if (payload.operation === 'STOCK_OUT') {
        diff = -moveQty;
      } else if (payload.operation === 'STOCK_TRANSFER') {
        const isSrcStorage = String(payload.location_id || '').toUpperCase().includes('STORAGE');
        const isDestStorage = String(payload.destination_location_id || '').toUpperCase().includes('STORAGE');
        if (isSrcStorage && !isDestStorage) diff = -moveQty;
        else if (!isSrcStorage && isDestStorage) diff = moveQty;
      }

      // Update product in list using server's authoritative stock if available, or optimistic diff
      setProducts((prev) =>
        prev.map((p) => {
          if (String(p.variant_id) === String(payload.variant_id)) {
            const newStock = authoritativeStock !== undefined ? authoritativeStock : Math.max(0, p.available_quantity + diff);
            let status: StockStatus = 'OUT_OF_STOCK';
            if (newStock > 10) status = 'IN_STOCK';
            else if (newStock > 0) status = 'LOW_STOCK';
            return {
              ...p,
              available_quantity: newStock,
              on_hand_quantity: newStock,
              status,
            };
          }
          return p;
        })
      );

      // Update selected product drilldown
      if (selectedProduct && String(selectedProduct.variant_id) === String(payload.variant_id)) {
        const newStock = authoritativeStock !== undefined ? authoritativeStock : Math.max(0, selectedProduct.available_quantity + diff);
        let status: StockStatus = 'OUT_OF_STOCK';
        if (newStock > 10) status = 'IN_STOCK';
        else if (newStock > 0) status = 'LOW_STOCK';
        setSelectedProduct({
          ...selectedProduct,
          available_quantity: newStock,
          on_hand_quantity: newStock,
          status,
        });

        // Prepend optimistic ledger entry
        const optEntry: AgentLedgerEntry = {
          id: `opt-${Date.now()}`,
          variant_id: payload.variant_id,
          voucher_id: resData?.voucher_id || `VCH-${Date.now()}`,
          voucher_number: resData?.voucher_number || `VCH-MOV-${Date.now().toString().slice(-6)}`,
          voucher_type: payload.operation,
          transaction_date: new Date().toISOString(),
          entry_type: payload.operation === 'STOCK_IN' ? 'DEBIT' : 'CREDIT',
          quantity: moveQty,
          running_balance: newStock,
          batch_code: payload.batch_code || 'DEFAULT',
          narration: payload.narration || '',
          photos: payload.photos || [],
          balance_photos: payload.balance_photos || [],
          operation: payload.operation,
          recorded_by: 'You',
          location_id: payload.location_id,
          location_name: payload.location_name || locationsRef.current.find((l) => l.id === payload.location_id)?.name,
          destination_location_id: payload.destination_location_id,
          destination_location_name: payload.destination_location_name || locationsRef.current.find((l) => l.id === payload.destination_location_id)?.name,
        };
        setLedgerEntries((prev) => [optEntry, ...prev]);
        loadLedgerEntries(payload.variant_id);
      }

      return { success: true, data: resData };
    } catch (err: any) {
      return { success: false, error: err?.response?.data?.message || err?.message || 'Stock movement failed' };
    }
  }, [selectedProduct]);

  // 5-Location Stock Breakdown Fetcher (Rule 15 centralized hook API standard)
  const fetchStockBreakdown = useCallback(async (variantId: string, branchCode?: string): Promise<StockBreakdownResponse | null> => {
    if (!variantId) return null;
    try {
      const bCode = branchCode || selectedLocation || '';
      const reqConfig = bCode ? { headers: { 'X-Branch-Code': bCode } } : undefined;
      const res = await requestInventoryApi('get', ['inventory', 'stocks', 'breakdown'], { ...reqConfig, params: { variant_id: variantId } })
        .catch(() => null);
      return res?.data?.data || null;
    } catch {
      return null;
    }
  }, [selectedLocation]);

  // Agent Stock Settings Fetcher & Updater
  const fetchAgentStockSettings = useCallback(async (): Promise<AgentStockSettings | null> => {
    try {
      const res = await requestInventoryApi('get', ['inventory', 'agent-settings'])
        .catch(() => null);
      return res?.data?.data || null;
    } catch {
      return null;
    }
  }, []);

  const updateAgentStockSettings = useCallback(async (settings: AgentStockSettings): Promise<boolean> => {
    try {
      const res = await requestInventoryApi('put', ['inventory', 'agent-settings'], settings)
        .catch(() => null);
      return !!res?.data;
    } catch {
      return false;
    }
  }, []);

  // Fetch Batches for a Product
  const loadBatches = useCallback(async (variantId: string | number) => {
    if (!variantId) return;
    setLoadingBatches(true);
    setBatchesError(null);
    try {
      const res = await requestInventoryApi('get', ['inventory', 'batches'], { params: { entity_id: String(variantId), limit: 100 } });

      const raw = res?.data?.data || res?.data || [];
      const list: any[] = Array.isArray(raw) ? raw : [];

      const formatted: AgentBatchItem[] = list.map((b: any) => {
        const mfg = typeof b.manufacturing_date === 'object' && b.manufacturing_date !== null
          ? b.manufacturing_date.Time
          : b.manufacturing_date;
        const exp = typeof b.expiry_date === 'object' && b.expiry_date !== null
          ? b.expiry_date.Time
          : b.expiry_date;

        return {
          id: b.id,
          batch_code: b.name || b.batch_code || `BATCH-${b.id}`,
          entity_id: b.entity_id || variantId,
          available_quantity: Number(b.available_quantity || b.on_hand_quantity || 0),
          manufacturing_date: mfg,
          expiry_date: exp,
        };
      });

      if (isMountedRef.current) {
        setBatches(formatted);
      }
    } catch (err: any) {
      console.warn('Failed to load batches for item', err);
      if (isMountedRef.current) {
        const offline = typeof navigator !== 'undefined' && !navigator.onLine;
        setBatchesError(
          offline
            ? 'Waiting for network connection...'
            : 'Network error — could not load batches.'
        );
        setBatches([]);
      }
    } finally {
      if (isMountedRef.current) {
        setLoadingBatches(false);
      }
    }
  }, []);

  const openProductDrilldown = useCallback((product: AgentProductItem) => {
    setSelectedProduct(product);
    setDrilldownOpen(true);
    setActiveDrilldownTab('all_entries');
    setSelectedBatchCode('');
    loadLedgerEntries(product.variant_id, '', selectedLocation);
    loadBatches(product.variant_id);

    // Call dedicated total stock API for this product to guarantee 100% fresh live total stock
    requestInventoryApi('get', ['inventory', 'stock-ledgers', 'total'], { params: { variant_id: String(product.variant_id) } })
      .then((res: any) => {
        if (res?.data?.data?.total_stock !== undefined) {
          const freshTotal = Number(res.data.data.total_stock);
          setSelectedProduct((prev) => {
            if (!prev) return null;
            const rate = prev.sale_price ?? prev.mrp ?? 0;
            return {
              ...prev,
              available_quantity: freshTotal,
              on_hand_quantity: freshTotal,
              total_value: freshTotal * rate,
            };
          });
        }
      })
      .catch(() => null);

    // If product details are incomplete or placeholder (e.g. starts with "Item #" or "Variant #", or SKU is "N/A"),
    // asynchronously fetch authoritative variant metadata by ID via canonical catalogue service
    const isPlaceholderName = !product.variant_name || product.variant_name.startsWith('Item #') || product.variant_name.startsWith('Variant #');
    const isPlaceholderSku = !product.sku_code || product.sku_code === 'N/A';
    if (isPlaceholderName || isPlaceholderSku) {
      fetchCatalogueVariantById(product.variant_id)
        .then((varData: any) => {
          if (varData) {
            const authoritativeName = varData.name || varData.title || varData.variant_name;
            const authoritativeSku = varData.sku_code || varData.sku;
            const authoritativeUnit = resolveItemUnit(varData);
            if (authoritativeName || authoritativeSku) {
              setSelectedProduct((prev) => {
                if (!prev || String(prev.variant_id) !== String(product.variant_id)) return prev;
                return {
                  ...prev,
                  variant_name: authoritativeName || prev.variant_name,
                  sku_code: authoritativeSku || prev.sku_code,
                  unit_name: authoritativeUnit || prev.unit_name,
                  base_unit: authoritativeUnit || prev.base_unit,
                  unit: authoritativeUnit || prev.unit,
                };
              });
            }
          }
        })
        .catch(() => null);
    }
  }, [selectedLocation, loadLedgerEntries, loadBatches]);

  const closeProductDrilldown = useCallback(() => {
    setDrilldownOpen(false);
    setSelectedProduct(null);
  }, []);

  const switchDrilldownTab = useCallback((tab: 'all_entries' | 'batch_stock' | 'batch_entries') => {
    setActiveDrilldownTab(tab);
    if (!selectedProduct) return;
    if (tab === 'all_entries') {
      loadLedgerEntries(selectedProduct.variant_id, '', selectedLocation);
    } else if (tab === 'batch_stock') {
      loadBatches(selectedProduct.variant_id);
    } else if (tab === 'batch_entries') {
      loadLedgerEntries(selectedProduct.variant_id, selectedBatchCode, selectedLocation);
    }
  }, [selectedProduct, selectedLocation, selectedBatchCode, loadLedgerEntries, loadBatches]);

  const filterByBatch = useCallback((batchCode: string) => {
    setSelectedBatchCode(batchCode);
    if (selectedProduct) {
      loadLedgerEntries(selectedProduct.variant_id, batchCode, selectedLocation);
    }
  }, [selectedProduct, selectedLocation, loadLedgerEntries]);

  // Backend-powered search across 1.5 Lakhs products for entity selectors
  const searchCatalogueStocks = useCallback(
    async (query: string, _locationId?: string, limit: number = 50): Promise<AgentProductItem[]> => {
      try {
        const trimmedQuery = (query || '').trim();

        // 1. Authoritative catalogue variants search across all 1.5 Lakhs products
        const isUuid = /^[0-9a-fA-F-]{20,}$/.test(trimmedQuery);
        let catRes = await fetchCatalogueVariants(
          trimmedQuery
            ? (isUuid ? { ids: trimmedQuery, limit } : { search: trimmedQuery, limit })
            : { limit }
        );
        let catData = Array.isArray(catRes?.data) ? catRes.data : (Array.isArray(catRes) ? catRes : []);

        if (catData.length === 0 && isUuid) {
          const singleItem: any = await fetchCatalogueVariantById(trimmedQuery);
          if (singleItem && (singleItem.id || singleItem.variant_id)) {
            catData = [singleItem];
          }
        }

        if (catData.length > 0) {
          return catData.map((item: any) => {
            const vId = String(item.id || item.variant_id || '');
            let parsedPackings: any[] = [];
            if (Array.isArray(item.packings)) {
              parsedPackings = item.packings;
            } else if (typeof item.packings === 'string' && item.packings.trim()) {
              try {
                parsedPackings = JSON.parse(item.packings);
              } catch {}
            }
            const avail = Number(item.available_stock ?? item.available_quantity ?? 0);
            return {
              id: vId,
              variant_id: vId,
              variant_name: item.name || item.title || item.variant_name || `Variant #${vId}`,
              sku_code: item.sku_code || item.sku || '',
              barcode: item.barcode || (Array.isArray(item.barcodes) ? item.barcodes[0] : '') || '',
              available_quantity: avail,
              on_hand_quantity: Number(item.total_stock ?? item.on_hand_quantity ?? avail),
              reserved_quantity: Number(item.reserved_quantity ?? 0),
              damaged_quantity: Number(item.damaged_quantity ?? 0),
              status: avail > 10 ? 'IN_STOCK' : avail > 0 ? 'LOW_STOCK' : 'OUT_OF_STOCK',
              unit: resolveItemUnit(item),
              base_unit: resolveItemUnit(item),
              unit_name: resolveItemUnit(item),
              image_path: item.image_path || item.thumbnail || (Array.isArray(item.image_paths) ? item.image_paths[0] : '') || '',
              packings: parsedPackings.map((p: any) => ({
                name: p.name || p.packing || 'Pack',
                size: Number(p.size || p.quantity || 1) > 0 ? Number(p.size || p.quantity || 1) : 1,
                is_default: Boolean(p.is_default),
              })),
            };
          });
        }
      } catch (err) {
        console.warn('[useInventoryAgent] searchCatalogueStocks:', err);
      }
      return [];
    },
    []
  );

  // Initial load & online/offline listeners
  useEffect(() => {
    openInventoryDB().catch(() => {});
    loadLocations();
    loadProducts('', selectedLocation);
  }, [loadLocations, loadProducts, selectedLocation]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOnline = () => {
      setIsOnline(true);
      if (productsErrorRef.current) {
        loadProducts(currentSearchRef.current, currentLocationRef.current, 1, false, true);
      }
    };
    const handleOffline = () => {
      setIsOnline(false);
      setProductsError((prev) => prev || 'Waiting for network connection...');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [loadProducts]);

  // Real-time live stock reactive sync: debounced authoritative breakdown re-fetch on SSE signals
  const debounceTimersRef = useRef<Record<string, any>>({});

  useEffect(() => {
    const unsub = subscribeStockUpdate((delta) => {
      if (!delta || !delta.variant_id) return;
      const vId = String(delta.variant_id);

      if (debounceTimersRef.current[vId]) {
        clearTimeout(debounceTimersRef.current[vId]);
      }

      debounceTimersRef.current[vId] = setTimeout(async () => {
        delete debounceTimersRef.current[vId];
        const breakdown = await fetchStockBreakdown(vId);
        if (breakdown) {
          const availQty = breakdown.storage ?? 0;
          const totalQty = breakdown.total_stock ?? availQty;
          const status = availQty > 10 ? 'IN_STOCK' : availQty > 0 ? 'LOW_STOCK' : 'OUT_OF_STOCK';
          setProducts((prev) =>
            prev.map((item) => {
              if (String(item.variant_id) === vId || String(item.id) === vId) {
                return {
                  ...item,
                  available_quantity: availQty,
                  on_hand_quantity: totalQty,
                  status,
                };
              }
              return item;
            })
          );
          setSelectedProduct((prev) => {
            if (prev && (String(prev.variant_id) === vId || String(prev.id) === vId)) {
              return {
                ...prev,
                available_quantity: availQty,
                on_hand_quantity: totalQty,
                status,
              };
            }
            return prev;
          });
        }
      }, 150);
    });

    return () => {
      unsub();
      Object.values(debounceTimersRef.current).forEach((t) => clearTimeout(t));
      debounceTimersRef.current = {};
    };
  }, [fetchStockBreakdown]);

  return {
    products,
    setProducts,
    loadingProducts,
    loadingMore,
    productsError,
    isOnline,
    loadProducts,
    loadMoreProducts,
    page,
    totalResults,
    hasMore,
    locations,
    loadLocations,
    selectedLocation,
    setSelectedLocation,
    selectedProduct,
    setSelectedProduct,
    totalStockUnits,
    totalStockValue,
    drilldownOpen,
    openProductDrilldown,
    closeProductDrilldown,
    activeDrilldownTab,
    switchDrilldownTab,
    selectedBatchCode,
    filterByBatch,
    ledgerEntries,
    loadingLedger,
    ledgerError,
    batches,
    loadingBatches,
    batchesError,
    recordStockMovement,
    searchCatalogueStocks,
    fetchStockBreakdown,
    fetchAgentStockSettings,
    updateAgentStockSettings,
  };
}
