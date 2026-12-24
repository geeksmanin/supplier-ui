import { useState, useCallback, useRef, useEffect } from 'react';
import { apiClient } from '@geeksman/core-ui';
import { fetchCatalogueCategories, fetchCatalogueProducts } from './useCatalogueMasterApi';

export interface CatalogueItem {
  id: string | number;
  variant_id?: string;
  name: string;
  sku: string;
  barcode: string;
  selling_price: number;
  mrp?: number;
  cost_price?: number;
  tax_rate: number;
  hsn_code: string;
  uom: string;
  brand?: string;
  category?: string;
  image_url?: string;
  image_paths?: string[];
  media_paths?: string[];
  variants?: any[];
  is_active?: boolean;
}

export interface UseCatalogueOptions {
  debounceMs?: number;
  limit?: number;
  autoFetch?: boolean;
}

// Global in-memory cache shared across hook instances (Rule 15 Zero Duplicate Fetching)
const catalogueMemoryCache = new Map<string, CatalogueItem>();
const barcodeCache = new Map<string, CatalogueItem>();
const skuCache = new Map<string, CatalogueItem>();

export function useCatalogue(options: UseCatalogueOptions = {}) {
  const { debounceMs = 250, limit = 50, autoFetch = false } = options;

  const [items, setItems] = useState<CatalogueItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [page, setPage] = useState<number>(1);
  const [error, setError] = useState<string | null>(null);

  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentQueryRef = useRef<string>('');

  const cacheItem = useCallback((item: CatalogueItem) => {
    if (item.id) catalogueMemoryCache.set(String(item.id), item);
    if (item.barcode) barcodeCache.set(item.barcode.trim(), item);
    if (item.sku) skuCache.set(item.sku.trim().toLowerCase(), item);
  }, []);

  const mapApiItem = useCallback((raw: any): CatalogueItem => {
    return {
      ...raw,
      id: raw.id,
      variant_id: raw.variant_id || (raw.variant ? raw.variant.id : String(raw.id)),
      name: raw.name || raw.title || 'Unknown Item',
      sku: raw.sku || raw.sku_code || '',
      barcode: raw.barcode || '',
      selling_price: Number(raw.selling_price || raw.price || raw.mrp || 0),
      mrp: Number(raw.mrp || raw.selling_price || 0),
      cost_price: Number(raw.cost_price || 0),
      tax_rate: Number(raw.tax_rate || raw.tax_percentage || 0),
      hsn_code: raw.hsn_code || raw.hsn || '',
      uom: raw.uom || raw.unit || 'PCS',
      brand: raw.brand?.name || raw.brand_name || '',
      category: raw.category?.name || raw.category_name || '',
      image_url:
        raw.image_url ||
        raw.thumbnail ||
        (Array.isArray(raw.image_paths) && raw.image_paths[0]) ||
        (Array.isArray(raw.media_paths) && raw.media_paths[0]) ||
        (Array.isArray(raw.images) && (raw.images[0]?.url || raw.images[0])) ||
        '',
      is_active: raw.is_active !== false,
    };
  }, []);

  const requestProducts = useCallback(async (params: any) => {
    return await fetchCatalogueProducts(params);
  }, []);

  // Sub-second exact barcode resolution (CATALOGUE-03)
  const getByBarcode = useCallback(async (barcode: string): Promise<CatalogueItem | null> => {
    const cleanBarcode = barcode.trim();
    if (!cleanBarcode) return null;

    // 1. Instant Cache Hit (0ms)
    if (barcodeCache.has(cleanBarcode)) {
      return barcodeCache.get(cleanBarcode)!;
    }

    setLoading(true);
    setError(null);
    try {
      // Query backend catalogue API via search and verify exact barcode match
      const target = cleanBarcode.toLowerCase();
      const res = await requestProducts({ search: cleanBarcode, limit: 15 });
      const data = res.data?.data;
      const list = Array.isArray(data) ? data : data?.items || [];
      for (const raw of list) {
        const mapped = mapApiItem(raw);
        const mappedAny = mapped as any;
        const topCodes: string[] = [
          ...(mapped.barcode ? [String(mapped.barcode)] : []),
          ...(Array.isArray(mappedAny.barcodes) ? mappedAny.barcodes.map(String) : []),
          ...(Array.isArray(raw?.barcodes) ? raw.barcodes.map(String) : []),
        ];
        const variantCodes: string[] = Array.isArray(mapped.variants)
          ? mapped.variants.flatMap((v: any) => [
              ...(v?.barcode ? [String(v.barcode)] : []),
              ...(Array.isArray(v?.barcodes) ? v.barcodes.map(String) : []),
            ])
          : [];
        if ([...topCodes, ...variantCodes].some((c) => c.trim().toLowerCase() === target)) {
          cacheItem(mapped);
          return mapped;
        }
      }
      return null;
    } catch (err: any) {
      setError(err?.message || 'Failed to resolve barcode');
      return null;
    } finally {
      setLoading(false);
    }
  }, [cacheItem, mapApiItem]);

  // Fast exact SKU lookup
  const getBySKU = useCallback(async (sku: string): Promise<CatalogueItem | null> => {
    const cleanSKU = sku.trim().toLowerCase();
    if (!cleanSKU) return null;

    if (skuCache.has(cleanSKU)) {
      return skuCache.get(cleanSKU)!;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await requestProducts({ search: cleanSKU, limit: 15 });
      const data = res.data?.data;
      const list = Array.isArray(data) ? data : data?.items || [];
      for (const raw of list) {
        const mapped = mapApiItem(raw);
        const topSku = String(mapped.sku || (mapped as any).sku_code || '').trim().toLowerCase();
        const hasVariantSku = Array.isArray(mapped.variants)
          && mapped.variants.some((v: any) => String(v?.sku_code || v?.sku || '').trim().toLowerCase() === cleanSKU);
        if (topSku === cleanSKU || hasVariantSku) {
          cacheItem(mapped);
          return mapped;
        }
      }
      return null;
      return null;
    } catch (err: any) {
      setError(err?.message || 'Failed to resolve SKU');
      return null;
    } finally {
      setLoading(false);
    }
  }, [cacheItem, mapApiItem]);

  const fetchProducts = useCallback(
    async (query: string = '', pageToFetch: number = 1, append: boolean = false): Promise<CatalogueItem[]> => {
      const term = query.trim();
      currentQueryRef.current = term;

      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setPage(1);
      }
      setError(null);

      try {
        const res = await requestProducts({
          search: term || undefined,
          page: pageToFetch,
          limit,
        });
        const data = res.data?.data;
        const list = Array.isArray(data) ? data : data?.items || [];
        const mappedList: CatalogueItem[] = list.map((raw: any) => {
          const item = mapApiItem(raw);
          cacheItem(item);
          return item;
        });

        if (append) {
          setItems((prev) => {
            const existingIds = new Set(prev.map((i) => String(i.id)));
            const newUnique = mappedList.filter((i) => !existingIds.has(String(i.id)));
            return [...prev, ...newUnique];
          });
        } else {
          setItems(mappedList);
        }

        setPage(pageToFetch);
        setHasMore(mappedList.length >= limit);
        return mappedList;
      } catch (err: any) {
        setError(err?.message || 'Failed to search catalogue');
        if (!append) setItems([]);
        return [];
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [limit, cacheItem, mapApiItem, requestProducts]
  );

  const loadMore = useCallback(async () => {
    if (loading || loadingMore || !hasMore) return;
    const nextPage = page + 1;
    await fetchProducts(currentQueryRef.current, nextPage, true);
  }, [loading, loadingMore, hasMore, page, fetchProducts]);

  // Debounced search for product lists / autocompletes
  const search = useCallback(
    (query: string) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      debounceTimerRef.current = setTimeout(() => {
        fetchProducts(query, 1, false);
      }, debounceMs);
    },
    [debounceMs, fetchProducts]
  );

  useEffect(() => {
    if (autoFetch) {
      fetchProducts('', 1, false);
    }
  }, [autoFetch, fetchProducts]);

  const refresh = useCallback(() => {
    return fetchProducts(currentQueryRef.current, 1, false);
  }, [fetchProducts]);

  const clearCache = useCallback(() => {
    catalogueMemoryCache.clear();
    barcodeCache.clear();
    skuCache.clear();
  }, []);

  const fetchCustomerProducts = useCallback(
    async (params: any = {}): Promise<CatalogueItem[]> => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiClient.get('/catalogue/customer/products', {
          params: { limit: 100, ...params },
        });
        const data = res.data?.data;
        const list = Array.isArray(data) ? data : data?.items || [];
        const mappedList: CatalogueItem[] = list.map((raw: any) => {
          const item = mapApiItem(raw);
          cacheItem(item);
          return item;
        });
        setItems(mappedList);
        return mappedList;
      } catch (err: any) {
        setError(err?.message || 'Failed to fetch customer products');
        return [];
      } finally {
        setLoading(false);
      }
    },
    [cacheItem, mapApiItem]
  );

  const fetchCategories = useCallback(async (params: any = {}): Promise<any[]> => {
    try {
      const res = await fetchCatalogueCategories({ limit: 100, ...params });
      return res.data?.data || res.data || [];
    } catch (err) {
      console.error('[Catalogue] Failed to fetch categories:', err);
      return [];
    }
  }, []);

  const fetchCustomerVariant = useCallback(async (variantId: string): Promise<any | null> => {
    try {
      const res = await apiClient.get(`/catalogue/customer/variants/${variantId}`);
      return res.data?.data || res.data || null;
    } catch (err) {
      console.error('[Catalogue] Failed to fetch variant:', err);
      return null;
    }
  }, []);

  return {
    items,
    loading,
    loadingMore,
    hasMore,
    page,
    loadMore,
    error,
    search,
    fetchProducts,
    fetchCustomerProducts,
    fetchCategories,
    fetchCustomerVariant,
    refresh,
    getByBarcode,
    getBySKU,
    cacheItem,
    clearCache,
  };
}
