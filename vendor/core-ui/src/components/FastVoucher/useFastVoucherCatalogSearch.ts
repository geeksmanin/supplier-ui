import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { apiClient } from '../../api/client';
import type { InventoryStockUpdatedDetail } from '../../types/inventoryEvents';
import { VoucherCatalogConfig } from './FastVoucherEntryLayout.types';

function resolveItemVariantStock(item: any, liveStockMap: Record<string, number>): number | undefined {
  const vId = String(item?.variant_id || item?.id || '');
  if (vId && liveStockMap[vId] !== undefined) {
    return Number(liveStockMap[vId]);
  }
  const raw = item?.available_quantity ?? item?.available_stock ?? item?.stock ?? item?.current_stock;
  if (raw !== undefined && raw !== null && raw !== '') {
    const num = Number(raw);
    return Number.isNaN(num) ? undefined : num;
  }
  return undefined;
}

function isZeroStockCatalogItem(item: any, liveStockMap: Record<string, number>): boolean {
  if (!item) return false;
  if (item._itemType === 'batch') {
    const qty = resolveItemVariantStock(item, liveStockMap);
    return qty !== undefined && qty <= 0;
  }
  if (item._itemType === 'product') {
    const variants = Array.isArray(item.variants) ? item.variants : [];
    if (variants.length === 0) return false;
    let hasResolved = false;
    for (const v of variants) {
      const qty = resolveItemVariantStock(v, liveStockMap);
      if (qty === undefined) return false; // Wait until all variant stocks resolve
      hasResolved = true;
      if (qty > 0) return false;
    }
    return hasResolved;
  }
  const qty = resolveItemVariantStock(item, liveStockMap);
  return qty !== undefined && qty <= 0;
}

function dispatchStockRequestsForItems(items: any[], warehouseId?: string): void {
  items.forEach((item) => {
    if (!item || item._itemType === 'batch') return;
    if (item._itemType === 'product' && Array.isArray(item.variants)) {
      item.variants.forEach((v: any) => {
        const vId = String(v?.id || v?.variant_id || '');
        if (vId) {
          window.dispatchEvent(
            new CustomEvent('inventory_stock_request', {
              detail: { variant_id: vId, warehouse_id: warehouseId },
            })
          );
        }
      });
      return;
    }
    const vId = String(item.variant_id || item.id || '');
    if (vId) {
      window.dispatchEvent(
        new CustomEvent('inventory_stock_request', {
          detail: { variant_id: vId, warehouse_id: warehouseId },
        })
      );
    }
  });
}

function mergeCatalogItems(rawBatches: any[], rawVariants: any[], rawProducts: any[], productsFirst = false, query = ''): any[] {
  const merged: any[] = [];
  const seenVariantIds = new Set<string>();
  const cleanQ = query.trim().toLowerCase();

  const normalizedBatches = rawBatches.map((b: any) => ({
    ...b,
    id: b.variant_id || b.id,
    variant_id: b.variant_id || b.id,
    name: b.variant_name || b.product_name || b.sku_code || b.variant_id,
    product_name: b.product_name || b.variant_name,
    available_quantity: b.available_stock,
    stock: b.available_stock,
    current_stock: b.available_stock,
    _itemType: 'batch',
  }));

  normalizedBatches.sort((a: any, b: any) => {
    const aExact =
      (a.batch_code || '').toLowerCase() === cleanQ || (a.batch_display_name || '').toLowerCase() === cleanQ;
    const bExact =
      (b.batch_code || '').toLowerCase() === cleanQ || (b.batch_display_name || '').toLowerCase() === cleanQ;
    if (aExact && !bExact) return -1;
    if (!aExact && bExact) return 1;
    return Number(b.available_stock || 0) - Number(a.available_stock || 0);
  });

  const appendVariants = () => {
    rawVariants.forEach((v: any) => {
      const vId = String(v.id || v.variant_id || '');
      if (vId) {
        if (seenVariantIds.has(vId)) return;
        seenVariantIds.add(vId);
      }
      merged.push({
        ...v,
        _itemType: 'variant',
      });
    });
  };

  const appendMultiVariantProducts = () => {
    rawProducts.forEach((p: any) => {
      const variants = Array.isArray(p.variants) ? p.variants : [];
      if (variants.length > 1) {
        merged.push({
          ...p,
          _itemType: 'product',
        });
      }
    });
  };

  const appendSingleVariantProducts = () => {
    rawProducts.forEach((p: any) => {
      const variants = Array.isArray(p.variants) ? p.variants : [];
      if (variants.length === 1) {
        const singleV = variants[0];
        const singleVId = String(singleV.id || singleV.variant_id || '');
        if (singleVId && !seenVariantIds.has(singleVId)) {
          seenVariantIds.add(singleVId);
          merged.push({
            ...singleV,
            product: p,
            _itemType: 'variant',
          });
        }
      }
    });
  };

  if (productsFirst) {
    appendMultiVariantProducts();
    normalizedBatches.forEach((b) => merged.push(b));
    appendSingleVariantProducts();
    appendVariants();
  } else {
    normalizedBatches.forEach((b) => merged.push(b));
    appendVariants();
    appendMultiVariantProducts();
    appendSingleVariantProducts();
  }

  return merged;
}

interface UseFastVoucherCatalogSearchProps {
  catalogConfig?: VoucherCatalogConfig;
}

export function useFastVoucherCatalogSearch({ catalogConfig }: UseFastVoucherCatalogSearchProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [defaultResults, setDefaultResults] = useState<any[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedResultIndex, setSelectedResultIndex] = useState<number>(0);
  const [liveStockMap, setLiveStockMap] = useState<Record<string, number>>({});

  // Initial catalogue load on component mount so click/focus immediately displays items
  const loadInitialProducts = useCallback(async () => {
    try {
      const variantEndpoint = catalogConfig?.searchEndpoint || '/catalogue/variants';
      const productEndpoint = catalogConfig?.productEndpoint || (variantEndpoint.includes('/variants') ? variantEndpoint.replace('/variants', '/products') : undefined);
      const initialPromises: Promise<any>[] = [
        apiClient.get(variantEndpoint, {
          params: {
            limit: 25,
            is_active: true,
            skip_count: 'true',
            ...(catalogConfig?.searchParams || {}),
          },
        }),
      ];
      if (productEndpoint) {
        initialPromises.push(
          apiClient.get(productEndpoint, {
            params: {
              limit: 12,
              is_active: true,
            },
          })
        );
      }
      const [variantsRes, productsRes] = await Promise.allSettled(initialPromises);

      const rawVariants =
        variantsRes && variantsRes.status === 'fulfilled'
          ? Array.isArray(variantsRes.value?.data?.data)
            ? variantsRes.value.data.data
            : Array.isArray(variantsRes.value?.data)
            ? variantsRes.value.data
            : []
          : [];

      const rawProducts =
        productsRes && productsRes.status === 'fulfilled'
          ? Array.isArray(productsRes.value?.data?.data)
            ? productsRes.value.data.data
            : Array.isArray(productsRes.value?.data)
            ? productsRes.value.data
            : []
          : [];

      const merged = mergeCatalogItems([], rawVariants, rawProducts, Boolean(catalogConfig?.productsFirst));
      setDefaultResults(merged);
      setSearchResults((prev) => (prev.length === 0 ? merged : prev));
    } catch {
      // Ignore background prefetch errors
    }
  }, [catalogConfig?.searchEndpoint, catalogConfig?.searchParams, catalogConfig?.productsFirst]);

  useEffect(() => {
    loadInitialProducts();
  }, [loadInitialProducts]);

  // Open search dropdown and ensure items are loaded
  const openSearch = useCallback(() => {
    if (defaultResults.length === 0) {
      loadInitialProducts();
    } else if (!searchQuery.trim()) {
      setSearchResults(defaultResults);
    }
    setIsSearchOpen(true);
  }, [defaultResults, searchQuery, loadInitialProducts]);

  // 1. Dynamic Live Stock Ingestion via Domain Event Bus (Decoupled & Non-blocking)
  useEffect(() => {
    if (catalogConfig?.showStock === false) return;

    const handleStockUpdate = (e: CustomEvent<InventoryStockUpdatedDetail>) => {
      const delta = e?.detail;
      if (!delta?.variant_id) return;
      const vId = String(delta.variant_id);
      const passed = Number(delta.passed_quantity ?? delta.available_quantity ?? 0);
      setLiveStockMap((prev) => ({
        ...prev,
        [vId]: passed,
      }));
    };

    window.addEventListener('inventory_stock_updated', handleStockUpdate as EventListener);
    return () => {
      window.removeEventListener('inventory_stock_updated', handleStockUpdate as EventListener);
    };
  }, [catalogConfig?.showStock]);

  // 2. Request stock for displayed search results without blocking UI
  useEffect(() => {
    if (catalogConfig?.showStock === false || searchResults.length === 0) return;
    dispatchStockRequestsForItems(searchResults, catalogConfig?.warehouseId);
  }, [searchResults, catalogConfig?.showStock, catalogConfig?.warehouseId]);

  // 3. Debounced Product Catalog, Batch & Variant Search with AbortController
  const abortControllerRef = useRef<AbortController | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastCompletedQueryRef = useRef<string>('');
  const lastCompletedResultsRef = useRef<any[]>([]);

  // Cleanup abort controller on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const executeCatalogSearch = useCallback(
    async (rawQ: string): Promise<any[] | null> => {
      const trimmed = rawQ.trim();
      if (!trimmed) {
        setSearchResults(defaultResults);
        setSearchLoading(false);
        return defaultResults;
      }

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setSearchLoading(true);
      try {
        const variantEndpoint = catalogConfig?.searchEndpoint || '/catalogue/variants';
        const productEndpoint =
          catalogConfig?.productEndpoint ||
          (variantEndpoint.includes('/variants') ? variantEndpoint.replace('/variants', '/products') : undefined);
        const batchEndpoint =
          catalogConfig?.batchLookupEndpoint !== undefined
            ? catalogConfig.batchLookupEndpoint
            : '/inventory/batches/lookup';

        const variantPromise = apiClient.get(variantEndpoint, {
          params: {
            search: trimmed,
            ...(catalogConfig?.searchParams || {}),
            limit: 25,
            skip_count: 'true',
          },
          signal: controller.signal,
        });

        const productPromise = productEndpoint
          ? apiClient.get(productEndpoint, {
              params: {
                search: trimmed,
                limit: 12,
              },
              signal: controller.signal,
            })
          : Promise.resolve(null);

        const batchPromise = batchEndpoint
          ? apiClient
              .get(batchEndpoint, {
                params: {
                  search: trimmed,
                  ...(catalogConfig?.warehouseId ? { location_id: catalogConfig.warehouseId } : {}),
                  include_child_locations: 'true',
                  only_positive: 'true',
                  limit: 15,
                },
                signal: controller.signal,
              })
              .catch(() => null)
          : Promise.resolve(null);

        const [variantsRes, productsRes, batchesRes] = await Promise.allSettled([
          variantPromise,
          productPromise,
          batchPromise,
        ]);

        if (controller.signal.aborted) {
          return null;
        }

        const rawVariants =
          variantsRes && variantsRes.status === 'fulfilled'
            ? Array.isArray(variantsRes.value?.data?.data)
              ? variantsRes.value.data.data
              : Array.isArray(variantsRes.value?.data)
              ? variantsRes.value.data
              : []
            : [];

        const rawProducts =
          productsRes && productsRes.status === 'fulfilled' && productsRes.value
            ? Array.isArray(productsRes.value?.data?.data)
              ? productsRes.value.data.data
              : Array.isArray(productsRes.value?.data)
              ? productsRes.value.data
              : []
            : [];

        const rawBatches =
          batchesRes && batchesRes.status === 'fulfilled' && batchesRes.value
            ? Array.isArray(batchesRes.value?.data?.data)
              ? batchesRes.value.data.data
              : Array.isArray(batchesRes.value?.data)
              ? batchesRes.value.data
              : []
            : [];

        const merged = mergeCatalogItems(
          rawBatches,
          rawVariants,
          rawProducts,
          Boolean(catalogConfig?.productsFirst),
          trimmed
        );

        lastCompletedQueryRef.current = trimmed;
        lastCompletedResultsRef.current = merged;
        setSearchResults(merged);
        setIsSearchOpen(merged.length > 0 || trimmed.length > 0);
        setSelectedResultIndex(0);

        if (rawBatches.length > 0) {
          setLiveStockMap((prev) => {
            const next = { ...prev };
            rawBatches.forEach((b: any) => {
              const vId = String(b.variant_id || '');
              if (vId && b.available_stock !== undefined && next[vId] === undefined) {
                next[vId] = Number(b.available_stock);
              }
            });
            return next;
          });
        }

        if (catalogConfig?.showStock !== false) {
          dispatchStockRequestsForItems(merged, catalogConfig?.warehouseId);
        }

        return merged;
      } catch (err: any) {
        if (!controller.signal.aborted) {
          console.error('Failed to search products', err);
        }
        return null;
      } finally {
        if (!controller.signal.aborted) {
          setSearchLoading(false);
        }
      }
    },
    [
      defaultResults,
      catalogConfig?.searchEndpoint,
      catalogConfig?.productEndpoint,
      catalogConfig?.batchLookupEndpoint,
      catalogConfig?.searchParams,
      catalogConfig?.productsFirst,
      catalogConfig?.showStock,
      catalogConfig?.warehouseId,
    ]
  );

  const resolveImmediateSearch = useCallback(
    async (explicitQuery?: string): Promise<any | null> => {
      const target = (explicitQuery !== undefined ? explicitQuery : searchQuery).trim();
      if (!target) return null;
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      if (lastCompletedQueryRef.current === target && lastCompletedResultsRef.current.length > 0) {
        const idx =
          selectedResultIndex >= 0 && selectedResultIndex < lastCompletedResultsRef.current.length
            ? selectedResultIndex
            : 0;
        return lastCompletedResultsRef.current[idx] || lastCompletedResultsRef.current[0];
      }
      const results = await executeCatalogSearch(target);
      if (!results || results.length === 0) return null;
      return results[0];
    },
    [searchQuery, selectedResultIndex, executeCatalogSearch]
  );

  useEffect(() => {
    if (!searchQuery.trim()) {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      lastCompletedQueryRef.current = '';
      lastCompletedResultsRef.current = defaultResults;
      setSearchResults(defaultResults);
      setSearchLoading(false);
      return;
    }

    const timer = setTimeout(() => {
      void executeCatalogSearch(searchQuery);
    }, 300);
    debounceTimerRef.current = timer;
    return () => {
      clearTimeout(timer);
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [searchQuery, defaultResults, executeCatalogSearch]);

  const visibleSearchResults = useMemo(() => {
    if (!catalogConfig?.hideZeroStock) return searchResults;
    return searchResults.filter((item) => !isZeroStockCatalogItem(item, liveStockMap));
  }, [searchResults, catalogConfig?.hideZeroStock, liveStockMap]);

  return {
    searchQuery,
    setSearchQuery,
    searchResults: visibleSearchResults,
    setSearchResults,
    searchLoading,
    isSearchOpen,
    setIsSearchOpen,
    openSearch,
    selectedResultIndex,
    setSelectedResultIndex,
    liveStockMap,
    resolveImmediateSearch,
  };
}

