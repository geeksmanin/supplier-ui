import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiClient, createApiClient, SelectOption, useToast, useRefreshOnVisible, fetchAllPaginated, fetchLocationsList } from '@geeksman/core-ui';
import { fetchCatalogueVariants } from '@geeksman/catalogue';
import {
  LocationInventoryRow,
  CatalogueVariant,
  parseNullableInt,
  buildVariantSkuOption,
} from '../components/LocationInventoryList.types';

const invClient = createApiClient({ suffix: '/inventory' });
const fetchLocationInventoriesPage = (params: Record<string, string | number>) =>
  invClient.get('/location-inventories', { params });

export const useLocationInventoryList = () => {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const currentPage = Number(searchParams.get('page')) || 1;
  const pageSize = Number(searchParams.get('limit')) || 10;
  const locationIdFromUrl = searchParams.get('location_id') || '';
  const skuCodeFromUrl = searchParams.get('sku_code') || '';

  const [data, setData] = useState<LocationInventoryRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [locations, setLocations] = useState<SelectOption[]>([]);
  const [batchNamesById, setBatchNamesById] = useState<Record<number, string>>({});

  const [skuFilter, setSkuFilter] = useState(skuCodeFromUrl);
  const [locationFilter, setLocationFilter] = useState(locationIdFromUrl);
  const [selectedSkuOptions, setSelectedSkuOptions] = useState<SelectOption[]>([]);

  const variantSelectAsync = {
    url: '/catalogue/variants',
    searchParam: 'search',
    params: { page: 1, limit: 50 },
    debounceMs: 300,
    minSearchLength: 0,
    transform: (resBody: unknown) => {
      const data = (resBody as { data?: unknown })?.data ?? [];
      const list = (Array.isArray(data) ? data : [data]) as CatalogueVariant[];
      return list
        .map((variant) => buildVariantSkuOption(variant))
        .filter((option): option is SelectOption => option !== null);
    }
  };


  const fetchLocations = async () => {
    try {
      const list = await fetchLocationsList({ limit: 1000 });
      const res = { data: { data: Array.isArray(list) ? list : [] } };
      const rawData = res.data?.data;
      const list = Array.isArray(rawData?.items) ? rawData.items : (Array.isArray(rawData) ? rawData : []);
      setLocations([
        { value: '', label: 'All locations' },
        ...list.map((l: { id: string; name: string; code: string }) => ({
          value: l.id,
          label: `${l.name} (${l.code})`
        }))
      ]);
    } catch (err) {
      console.error(err);
    }
  };

  const enrichBatchNames = async (rows: LocationInventoryRow[]) => {
    const ids = [...new Set(
      rows
        .map(row => parseNullableInt(row.batch_id))
        .filter((id): id is number => id !== null)
    )];
    const missing = ids.filter(id => batchNamesById[id] === undefined);
    if (missing.length === 0) return;

    const entries = await Promise.all(
      missing.map(async (id) => {
        try {
          const res = await apiClient.get(`/batch/batchs/${id}`);
          const name = res.data?.data?.name;
          return [id, typeof name === 'string' ? name : ''] as const;
        } catch {
          return [id, ''] as const;
        }
      })
    );

    setBatchNamesById(prev => ({
      ...prev,
      ...Object.fromEntries(entries)
    }));
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = {
        page: currentPage,
        limit: pageSize
      };
      if (skuCodeFromUrl) params.sku_code = skuCodeFromUrl;
      if (locationIdFromUrl) params.location_id = locationIdFromUrl;

      const res = await fetchLocationInventoriesPage(params);
      if (res.data?.data) {
        const result = Array.isArray(res.data.data) ? res.data.data : [res.data.data];
        setData(result);
        setTotal((res.data.pagination_data?.total_results || res.data.pagination?.total_results) || result.length);
        await enrichBatchNames(result);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to load location inventory', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  useEffect(() => {
    setSkuFilter(skuCodeFromUrl);
    setLocationFilter(locationIdFromUrl);
  }, [skuCodeFromUrl, locationIdFromUrl]);

  useEffect(() => {
    let cancelled = false;
    const resolveSelectedSku = async () => {
      const sku = skuCodeFromUrl.trim();
      if (!sku) {
        setSelectedSkuOptions([]);
        return;
      }
      setSelectedSkuOptions((prev) => {
        if (prev.length === 1 && prev[0].value === sku) return prev;
        return prev.filter((option) => option.value === sku);
      });
      try {
        const vData = await fetchCatalogueVariants({ search: sku, limit: 10 });
        const res = { data: vData };
        const list = res.data?.data
          ? (Array.isArray(res.data.data) ? res.data.data : [res.data.data])
          : [];
        const match = (list as CatalogueVariant[]).find((variant) => variant.sku_code === sku) || list[0];
        if (cancelled) return;
        if (match) {
          const option = buildVariantSkuOption(match);
          setSelectedSkuOptions(option ? [option] : [{ value: sku, label: sku }]);
        } else {
          setSelectedSkuOptions([{ value: sku, label: sku }]);
        }
      } catch {
        if (!cancelled) {
          setSelectedSkuOptions([{ value: sku, label: sku }]);
        }
      }
    };
    resolveSelectedSku();
    return () => {
      cancelled = true;
    };
  }, [skuCodeFromUrl]);

  useEffect(() => {
    fetchData();
  }, [currentPage, pageSize, skuCodeFromUrl, locationIdFromUrl]);

  useEffect(() => {
    const handler = setTimeout(() => {
      const filtersChanged =
        skuFilter !== skuCodeFromUrl ||
        locationFilter !== locationIdFromUrl;

      if (filtersChanged) {
        setSearchParams(prev => {
          const next = new URLSearchParams(prev);
          if (skuFilter) next.set('sku_code', skuFilter);
          else next.delete('sku_code');
          if (locationFilter) next.set('location_id', locationFilter);
          else next.delete('location_id');
          next.set('page', '1');
          return next;
        }, { replace: true });
      }
    }, 300);
    return () => clearTimeout(handler);
  }, [skuFilter, locationFilter, skuCodeFromUrl, locationIdFromUrl, setSearchParams]);

  useRefreshOnVisible(() => {
    fetchData();
    fetchLocations();
  });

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

  const onExportAll = async () => fetchAllPaginated(async (page, limit) => {
    const params: Record<string, string | number> = { page, limit };
    if (skuCodeFromUrl) params.sku_code = skuCodeFromUrl;
    if (locationIdFromUrl) params.location_id = locationIdFromUrl;
    const res = await fetchLocationInventoriesPage(params);
    const raw = res.data?.data;
    const items = raw ? (Array.isArray(raw) ? raw : [raw]) : [];
    const totalCount = res.data?.pagination_data?.total_results ?? res.data?.pagination?.total_results;
    return { items, total: totalCount };
  });

  return {
    data, total, loading, pageSize, setPageSize, currentPage, setCurrentPage,
    skuFilter, setSkuFilter, selectedSkuOptions, variantSelectAsync,
    locationFilter, setLocationFilter, locations, batchNamesById,
    fetchData, onExportAll,
  };
};
