import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiClient, useRefreshOnVisible, fetchAllPaginated } from '@geeksman/core-ui';
import { fetchCatalogueVariants } from '@geeksman/catalogue';
import { fetchHubInventoryByVariants } from './useHubInventoryList';
import type { InventoryItem } from '../components/ItemList.types';

const fetchItemsPage = (params: Record<string, any>) => apiClient.get('/inventory/items', { params });

export const useItemList = () => {
export const ItemList: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchValFromUrl = searchParams.get('search') || '';
  const refreshTrigger = searchParams.get('r') || '';
  const currentPage = Number(searchParams.get('page')) || 1;
  const pageSize = Number(searchParams.get('limit')) || 10;

  const [searchVal, setSearchVal] = useState(searchValFromUrl);
  const [data, setData] = useState<InventoryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [selectedItem360, setSelectedItem360] = useState<InventoryItem | null>(null);

  const open360 = (item: InventoryItem) => {
    setSelectedItem360(item);
    window.history.pushState({ modalOpen: '360' }, '');
  };

  const close360 = () => {
    setSelectedItem360(null);
    if (window.history.state?.modalOpen === '360') {
      window.history.back();
    }
  };

  useEffect(() => {
    const handlePopState = () => setSelectedItem360(null);
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);


  const handleSyncCatalogue = async () => {
    setSyncing(true);
    try {
      await apiClient.post('/inventory/items/sync');
      fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setSyncing(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetchItemsPage({
        params: {
          page: currentPage,
          limit: pageSize,
          search: searchValFromUrl || undefined,
          sku_code: searchParams.get('sku_code') || undefined
        }
      });

      if (res.data?.data) {
        const result: InventoryItem[] = Array.isArray(res.data.data) ? res.data.data : [res.data.data];

        // Perform parallel batch lookup of details for the page items (exactly 2 requests)
        try {
          const variantIds = result.map(item => item.external_variant_id).filter(Boolean);
          if (variantIds.length > 0) {
            const uniqueIds = Array.from(new Set(variantIds));
            
            // Execute exactly two batch requests in parallel
            const [variantsRes, hubRes] = await Promise.all([
              fetchCatalogueVariants({ ids: uniqueIds.join(','), limit: 100 }),
              fetchHubInventoryByVariants(uniqueIds)
            ]);

            const variantsList = variantsRes?.data || [];
            const hubList = hubRes.data?.data || [];

            const variantMap = new Map<number, any>();
            variantsList.forEach((v: any) => {
              variantMap.set(v.id, v);
            });

            const stockMap = new Map<string, number>();
            hubList.forEach((h: any) => {
              stockMap.set(String(h.variant_id), h.on_hand_quantity || 0);
            });

            result.forEach(item => {
              const variant = variantMap.get(item.external_variant_id);
              if (variant) {
                item.variant_name = variant.name;
                item.image_path = variant.image_paths?.[0] || variant.imagePaths?.[0] || '';
              }
              item.on_hand_quantity = stockMap.get(String(item.external_variant_id)) || 0;
            });
          }
        } catch (enrichErr) {
          console.error('Failed to enrich page items', enrichErr);
        }

        if (currentPage > 1 && false) {
          setData(prev => {
            const existingIds = new Set(prev.map(item => item.id));
            const filteredNew = result.filter(item => !existingIds.has(item.id));
            return [...prev, ...filteredNew];
          });
        } else {
          setData(result);
        }
        setTotal((res.data.pagination_data?.total_results || res.data.pagination?.total_results) || result.length);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setData([]);
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set('page', '1');
      return next;
    }, { replace: true });
  }, [searchValFromUrl]);

  // When refresh is explicitly triggered, reset to page 1 and clear existing data
  // so mobile infinite-scroll list is fully replaced, not appended
  useEffect(() => {
    if (!refreshTrigger) return;
    setData([]);
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set('page', '1');
      return next;
    }, { replace: true });
  }, [refreshTrigger]);

  useEffect(() => {
    setSearchVal(searchValFromUrl);
  }, [searchValFromUrl]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchVal !== searchValFromUrl) {
        setSearchParams(prev => {
          const next = new URLSearchParams(prev);
          if (searchVal) next.set('search', searchVal);
          else next.delete('search');
          next.set('page', '1');
          return next;
        }, { replace: true });
      }
    }, 300);
    return () => clearTimeout(handler);
  }, [searchVal, searchValFromUrl, setSearchParams]);

  useEffect(() => {
    fetchData();
  }, [currentPage, pageSize, searchValFromUrl, searchParams.get('sku_code'), refreshTrigger]);

  const setCurrentPage = (val: number) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set('page', String(val));
      return next;
    }, { replace: true });
  };

  const setPageSize = (val: number) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set('limit', String(val));
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const highlightedId = searchParams.get('highlightedId');

  useEffect(() => {
    if (highlightedId && data.length > 0) {
      const element = document.getElementById(`row-${highlightedId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('row-flash-highlight');
        const timer = setTimeout(() => {
          element.classList.remove('row-flash-highlight');
          setSearchParams(prev => {
            const next = new URLSearchParams(prev);
            next.delete('highlightedId');
            return next;
          }, { replace: true });
        }, 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [highlightedId, data, setSearchParams]);

  useRefreshOnVisible(() => {
    fetchData();
  });

  const onRegisterItem = () => {
    navigate(`/inventory-items/new${window.location.search}`);
  };

  // Parse column filters from URL search params
  const columnFilters = {
    sku_code: searchParams.get('sku_code') || '',
    barcode: searchParams.get('barcode') || ''
  };

  const setColumnFilters = (filters: Record<string, string>) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      Object.entries(filters).forEach(([key, val]) => {
        if (val) next.set(key, val);
        else next.delete(key);
      });
      next.set('page', '1');
      return next;
    }, { replace: true });
  };
  const onExportAll = async () => fetchAllPaginated(async (page, limit) => {
    const res = await fetchItemsPage({
      page,
      limit,
      search: searchValFromUrl || undefined,
      sku_code: searchParams.get('sku_code') || undefined,
    });
    const raw = res.data?.data;
    const items = raw ? (Array.isArray(raw) ? raw : [raw]) : [];
    const totalCount = res.data?.pagination_data?.total_results ?? res.data?.pagination?.total_results;
    return { items, total: totalCount };
  });

  return {
    data, total, loading, searchVal, setSearchVal,
    currentPage, setCurrentPage, pageSize, setPageSize,
    fetchData, handleSyncCatalogue, syncing,
    onRegisterItem, open360, close360, selectedItem360,
    columnFilters, setColumnFilters, onExportAll,
  };
};
