import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { createApiClient, useToast, useRefreshOnVisible, fetchAllPaginated } from '@geeksman/core-ui';
import type { HubInventoryRow } from '../components/HubInventoryList.types';

const invClient = createApiClient({ suffix: '/inventory' });
const fetchHubInventoryPage = (params: Record<string, string | number>) =>
  invClient.get('/hub-inventories', { params });

export const fetchHubInventoryByVariants = (variantIds: Array<string | number>) =>
  fetchHubInventoryPage({ variant_ids: variantIds.join(','), limit: 100 });

export const useHubInventoryList = () => {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const currentPage = Number(searchParams.get('page')) || 1;
  const pageSize = Number(searchParams.get('limit')) || 10;
  const searchFromUrl = searchParams.get('search') || '';

  const [data, setData] = useState<HubInventoryRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searchFilter, setSearchFilter] = useState(searchFromUrl);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page: currentPage, limit: pageSize };
      if (searchFromUrl) params.search = searchFromUrl;
      const res = await fetchHubInventoryPage(params);
      if (res.data?.data) {
        const result = Array.isArray(res.data.data) ? res.data.data : [res.data.data];
        setData(result);
        setTotal((res.data.pagination_data?.total_results || res.data.pagination?.total_results) || result.length);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to load hub inventory', 'error');
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, searchFromUrl, showToast]);

  const onExportAll = useCallback(async () => {
    return fetchAllPaginated(async (page, limit) => {
      const params: Record<string, string | number> = { page, limit };
      if (searchFromUrl) params.search = searchFromUrl;
      const res = await fetchHubInventoryPage(params);
      const raw = res.data?.data;
      const items = raw ? (Array.isArray(raw) ? raw : [raw]) : [];
      const totalCount = res.data?.pagination_data?.total_results ?? res.data?.pagination?.total_results;
      return { items, total: totalCount };
    });
  }, [searchFromUrl]);

  useEffect(() => {
    setSearchFilter(searchFromUrl);
  }, [searchFromUrl]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchFilter !== searchFromUrl) {
        setSearchParams((prev) => {
          const next = new URLSearchParams(prev);
          if (searchFilter) next.set('search', searchFilter);
          else next.delete('search');
          next.set('page', '1');
          return next;
        }, { replace: true });
      }
    }, 300);
    return () => clearTimeout(handler);
  }, [searchFilter, searchFromUrl, setSearchParams]);

  useRefreshOnVisible(() => {
    fetchData();
  });

  const setCurrentPage = (val: number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('page', String(val));
      return next;
    }, { replace: true });
  };

  const setPageSize = (val: number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('limit', String(val));
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  return {
    data, total, loading, searchFilter, setSearchFilter,
    currentPage, setCurrentPage, pageSize, setPageSize,
    fetchData, onExportAll,
  };
};
