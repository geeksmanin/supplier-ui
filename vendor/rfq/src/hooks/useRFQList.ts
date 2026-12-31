import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { apiClient, useMediaQuery, useListKeyboardShortcuts, useRefreshOnVisible, fetchAllPaginated } from '@geeksman/core-ui';
import type { RFQ } from '../components/RFQList.types';

export function useRFQList() {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialPage = Math.max(1, Number(searchParams.get('page')) || 1);
  const initialLimit = Math.max(1, Number(searchParams.get('limit')) || 10);
  const initialSearch = searchParams.get('search') || '';
  const highlightedId = searchParams.get('highlightedId');

  const [data, setData] = useState<RFQ[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialLimit);
  const [searchVal, setSearchVal] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);

  useListKeyboardShortcuts({
    onCreateNew: () => navigate(`/rfqs/new${window.location.search}`),
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/rfq/rfqs', {
        params: { page: currentPage, limit: pageSize, search: debouncedSearch },
      });
      if (res.data?.data) {
        const result = Array.isArray(res.data.data) ? res.data.data : [res.data.data];
        setData(result);
        setTotal((res.data.pagination_data?.total_results || res.data.pagination?.total_results) || result.length);
      }
    } catch (err) {
      console.error('Failed to fetch RFQs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(searchVal), 300);
    return () => clearTimeout(handler);
  }, [searchVal]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (currentPage > 1) next.set('page', String(currentPage));
    if (pageSize !== 10) next.set('limit', String(pageSize));
    if (searchVal) next.set('search', searchVal);
    if (highlightedId) next.set('highlightedId', highlightedId);
    setSearchParams(next, { replace: true });
    fetchData();
  }, [currentPage, pageSize, debouncedSearch]);

  useRefreshOnVisible(() => {
    fetchData();
  });

  useEffect(() => {
    if (highlightedId && data.length > 0) {
      const el = document.getElementById(`row-${highlightedId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('row-flash-highlight');
        const timer = setTimeout(() => {
          el.classList.remove('row-flash-highlight');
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

  const handleExportAll = async () => {
    return fetchAllPaginated(async (page, limit) => {
      const res = await apiClient.get('/rfq/rfqs', {
        params: { page, limit, search: debouncedSearch },
      });
      const raw = res.data?.data;
      const items = raw ? (Array.isArray(raw) ? raw : [raw]) : [];
      const totalCount = res.data?.pagination_data?.total_results ?? res.data?.pagination?.total_results;
      return { items, total: totalCount };
    });
  };

  return {
    isDesktop,
    listProps: {
      data,
      total,
      loading,
      currentPage,
      setCurrentPage,
      pageSize,
      setPageSize,
      searchVal,
      setSearchVal,
      onOpenCreateModal: () => navigate(`/rfqs/new${window.location.search}`),
      onRowClick: (row: RFQ) => navigate(`/rfqs/${row.id}/edit${window.location.search}`),
      onNavigate: (path: string) => navigate(path),
      onExportAll: handleExportAll,
    },
  };
}
