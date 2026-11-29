import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiClient, SelectOption, useToast, useRefreshOnVisible } from '@geeksman/core-ui';
import { LocationInventoryListDesktop } from './LocationInventoryList.desktop';
import { LocationInventoryListMobile } from './LocationInventoryList.mobile';

type NullableString = string | { String: string; Valid: boolean } | null;
type NullableInt = number | { Int64: number; Valid: boolean } | null;

interface LocationInventoryRow {
  id: number;
  variant_id: string;
  sku_code: NullableString;
  batch_id: NullableInt;
  location_id: string;
  passed_quantity: number;
  failed_quantity: number;
}

const parseNullableInt = (val: NullableInt): number | null => {
  if (val === null || val === undefined) return null;
  if (typeof val === 'object' && 'Valid' in val) {
    if (!val.Valid) return null;
    return Number(val.Int64);
  }
  return Number(val);
};

interface CatalogueVariant {
  id?: string | number;
  sku_code?: string;
  name?: string;
}

const buildVariantSkuOption = (variant: CatalogueVariant): SelectOption | null => {
  const sku = (variant.sku_code || '').trim();
  if (!sku) return null;
  const name = variant.name || '';
  const label = name ? `${sku} — ${name}` : sku;
  return { value: sku, label };
};

export const LocationInventoryList: React.FC = () => {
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

  const [isMobile, setIsMobile] = useState(window.innerWidth <= 1024);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const fetchLocations = async () => {
    try {
      const res = await apiClient.get('/locations?limit=1000');
      if (res.data?.data) {
        setLocations([
          { value: '', label: 'All locations' },
          ...res.data.data.map((l: { id: string; name: string; code: string }) => ({
            value: l.id,
            label: `${l.name} (${l.code})`
          }))
        ]);
      }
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

      const res = await apiClient.get('/inventory/location-inventories', { params });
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
        const res = await apiClient.get('/catalogue/variants', {
          params: { search: sku, limit: 10 }
        });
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

  return isMobile ? (
    <LocationInventoryListMobile
      data={data}
      total={total}
      loading={loading}
      pageSize={pageSize}
      setPageSize={setPageSize}
      currentPage={currentPage}
      setCurrentPage={setCurrentPage}
      skuFilter={skuFilter}
      setSkuFilter={setSkuFilter}
      selectedSkuOptions={selectedSkuOptions}
      variantSelectAsync={variantSelectAsync}
      locationFilter={locationFilter}
      setLocationFilter={setLocationFilter}
      locations={locations}
      batchNamesById={batchNamesById}
      fetchData={fetchData}
    />
  ) : (
    <LocationInventoryListDesktop
      data={data}
      total={total}
      loading={loading}
      pageSize={pageSize}
      setPageSize={setPageSize}
      currentPage={currentPage}
      setCurrentPage={setCurrentPage}
      skuFilter={skuFilter}
      setSkuFilter={setSkuFilter}
      selectedSkuOptions={selectedSkuOptions}
      variantSelectAsync={variantSelectAsync}
      locationFilter={locationFilter}
      setLocationFilter={setLocationFilter}
      locations={locations}
      batchNamesById={batchNamesById}
      fetchData={fetchData}
    />
  );
};
