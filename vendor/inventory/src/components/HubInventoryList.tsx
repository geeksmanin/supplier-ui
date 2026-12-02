import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiClient, useToast, useRefreshOnVisible, useMediaQuery } from '@geeksman/core-ui';
import { HubInventoryListDesktop } from './HubInventoryList.desktop';
import { HubInventoryListMobile } from './HubInventoryList.mobile';

type NullableString = string | { String: string; Valid: boolean } | null;

interface HubInventoryRow {
  id: number;
  variant_id: string;
  sku_code: NullableString;
  variant_name?: string;
  on_hand_quantity: number;
  reserved_quantity: number;
  pass_available_quantity: number;
  fail_available_quantity: number;
  incoming_quantity: number;
}

export const HubInventoryList: React.FC = () => {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const currentPage = Number(searchParams.get('page')) || 1;
  const pageSize = Number(searchParams.get('limit')) || 10;
  const searchFromUrl = searchParams.get('search') || '';

  const [data, setData] = useState<HubInventoryRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [searchFilter, setSearchFilter] = useState(searchFromUrl);

  const isDesktop = useMediaQuery('(min-width: 768px)');

  const fetchData = async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = {
        page: currentPage,
        limit: pageSize
      };
      if (searchFromUrl) params.search = searchFromUrl;

      const res = await apiClient.get('/inventory/hub-inventories', { params });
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
  };

  useEffect(() => {
    setSearchFilter(searchFromUrl);
  }, [searchFromUrl]);

  useEffect(() => {
    fetchData();
  }, [currentPage, pageSize, searchFromUrl]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchFilter !== searchFromUrl) {
        setSearchParams(prev => {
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

  if (isDesktop) {
    return (
      <HubInventoryListDesktop
        data={data}
        total={total}
        loading={loading}
        searchFilter={searchFilter}
        setSearchFilter={setSearchFilter}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        pageSize={pageSize}
        setPageSize={setPageSize}
        fetchData={fetchData}
      />
    );
  }

  return (
    <HubInventoryListMobile
      data={data}
      total={total}
      loading={loading}
      searchFilter={searchFilter}
      setSearchFilter={setSearchFilter}
      currentPage={currentPage}
      setCurrentPage={setCurrentPage}
      pageSize={pageSize}
      setPageSize={setPageSize}
      fetchData={fetchData}
    />
  );
};
