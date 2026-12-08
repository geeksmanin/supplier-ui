import { useState, useEffect, useRef, useCallback } from 'react';
import { apiClient } from '../../api/client';
import type { InventoryStockUpdatedDetail } from '../../types/inventoryEvents';
import { VoucherCatalogConfig } from './FastVoucherEntryLayout.types';

function mergeCatalogItems(rawVariants: any[], rawProducts: any[], productsFirst = false): any[] {
  const merged: any[] = [];
  const seenVariantIds = new Set<string>();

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

  const appendProducts = () => {
    rawProducts.forEach((p: any) => {
      const variants = Array.isArray(p.variants) ? p.variants : [];
      if (variants.length > 1) {
        merged.push({
          ...p,
          _itemType: 'product',
        });
      } else if (variants.length === 1) {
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
    appendProducts();
    appendVariants();
  } else {
    appendVariants();
    appendProducts();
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

      const merged = mergeCatalogItems(rawVariants, rawProducts, Boolean(catalogConfig?.productsFirst));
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

    searchResults.forEach((res) => {
      if (res._itemType === 'variant') {
        const vId = String(res.id || res.variant_id || '');
        if (vId) {
          window.dispatchEvent(
            new CustomEvent('inventory_stock_request', {
              detail: {
                variant_id: vId,
                warehouse_id: catalogConfig?.warehouseId,
              },
            })
          );
        }
      }
    });
  }, [searchResults, catalogConfig?.showStock, catalogConfig?.warehouseId]);

  // 3. Debounced Product Catalog & Variant Dual Search with AbortController
  const abortControllerRef = useRef<AbortController | null>(null);

  // Cleanup abort controller on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      setSearchResults(defaultResults);
      setSearchLoading(false);
      return;
    }

    let isCancelled = false;
    const fetchProducts = async () => {
      // Abort previous in-flight request before starting a new search
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setSearchLoading(true);
      try {
        const variantEndpoint = catalogConfig?.searchEndpoint || '/catalogue/variants';
        const productEndpoint = catalogConfig?.productEndpoint || (variantEndpoint.includes('/variants') ? variantEndpoint.replace('/variants', '/products') : undefined);
        const searchPromises: Promise<any>[] = [
          apiClient.get(variantEndpoint, {
            params: {
              search: searchQuery,
              ...(catalogConfig?.searchParams || {}),
              limit: 25,
              skip_count: 'true',
            },
            signal: controller.signal,
          }),
        ];
        if (productEndpoint) {
          searchPromises.push(
            apiClient.get(productEndpoint, {
              params: {
                search: searchQuery,
                limit: 12,
              },
              signal: controller.signal,
            })
          );
        }

        // Progressive Instant Search: Catalog resolves without waiting for inventory ledger
        const [variantsRes, productsRes] = await Promise.allSettled(searchPromises);

        if (controller.signal.aborted || isCancelled) {
          return;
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
          productsRes && productsRes.status === 'fulfilled'
            ? Array.isArray(productsRes.value?.data?.data)
              ? productsRes.value.data.data
              : Array.isArray(productsRes.value?.data)
              ? productsRes.value.data
              : []
            : [];

        const merged = mergeCatalogItems(rawVariants, rawProducts, Boolean(catalogConfig?.productsFirst));

        if (!isCancelled && !controller.signal.aborted) {
          setSearchResults(merged);
          setIsSearchOpen(merged.length > 0 || searchQuery.trim().length > 0);
          setSelectedResultIndex(0);

          // Eagerly trigger stock inquiries for all returned variants immediately
          if (catalogConfig?.showStock !== false) {
            merged.forEach((item) => {
              const vId = String(item.id || item.variant_id || '');
              if (vId) {
                window.dispatchEvent(
                  new CustomEvent('inventory_stock_request', {
                    detail: {
                      variant_id: vId,
                      warehouse_id: catalogConfig?.warehouseId,
                    },
                  })
                );
              }
            });
          }
        }
      } catch (err: any) {
        if (!controller.signal.aborted && !isCancelled) {
          console.error('Failed to search products', err);
        }
      } finally {
        if (!isCancelled && !controller.signal.aborted) {
          setSearchLoading(false);
        }
      }
    };

    const timer = setTimeout(fetchProducts, 300);
    return () => {
      isCancelled = true;
      clearTimeout(timer);
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [searchQuery, defaultResults, catalogConfig?.searchEndpoint]);

  return {
    searchQuery,
    setSearchQuery,
    searchResults,
    setSearchResults,
    searchLoading,
    isSearchOpen,
    setIsSearchOpen,
    openSearch,
    selectedResultIndex,
    setSelectedResultIndex,
    liveStockMap,
  };
}

