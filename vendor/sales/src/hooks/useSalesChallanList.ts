import { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useMediaQuery, useRefreshOnVisible, useListKeyboardShortcuts, useToast, useBranch, fetchAllPaginated } from '@geeksman/core-ui';
import { organisationService } from '@geeksman/contacts';
import { fetchCatalogueVariants } from '@geeksman/catalogue';
import { fetchSalesOrdersList } from './useSalesOrders';
import { fetchSalesChallansList, fetchSalesChallanById, deleteSalesChallan } from './useSalesChallans';
import type { SalesChallan } from '../components/SalesChallanList';

export function useSalesChallanList() {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { activeBranch, isMultiBranch, availableBranches } = useBranch();

  useListKeyboardShortcuts({
    onCreateNew: () => navigate(`/sales-challans/new${window.location.search}`),
  });

  const currentPage = Number(searchParams.get('page')) || 1;
  const pageSize = Number(searchParams.get('limit')) || 10;
  const searchVal = searchParams.get('search') || '';
  const [debouncedSearch, setDebouncedSearch] = useState(searchVal);

  const columnFilters = useMemo(() => {
    const filters: Record<string, string> = {};
    for (const [key, value] of searchParams.entries()) {
      if (key.startsWith('col_')) {
        filters[key.substring(4)] = value;
      }
    }
    return filters;
  }, [searchParams]);

  const setCurrentPage = useCallback((val: number) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set('page', String(val));
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  const setPageSize = useCallback((val: number) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set('limit', String(val));
      next.set('page', '1');
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  const setSearchVal = useCallback((val: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (val) next.set('search', val);
      else next.delete('search');
      next.set('page', '1');
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  const setColumnFilters = useCallback((filters: any) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      for (const key of Array.from(next.keys())) {
        if (key.startsWith('col_')) {
          next.delete(key);
        }
      }
      const resolved = typeof filters === 'function' ? filters(columnFilters) : filters;
      for (const [key, value] of Object.entries(resolved)) {
        if (value) {
          next.set(`col_${key}`, String(value));
        }
      }
      next.set('page', '1');
      return next;
    }, { replace: true });
  }, [columnFilters, setSearchParams]);

  const [data, setData] = useState<SalesChallan[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [customDateStart, setCustomDateStart] = useState('');
  const [customDateEnd, setCustomDateEnd] = useState('');
  const [organisations, setOrganisations] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [salesOrders, setSalesOrders] = useState<any[]>([]);
  const [detailsCache, setDetailsCache] = useState<Record<number, any>>({});
  const [loadingDetails, setLoadingDetails] = useState<Record<number, boolean>>({});
  const [confirmConfig, setConfirmConfig] = useState<{
    title: string;
    message: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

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

  const buildChallanQueryParams = useCallback((page: number, limit: number) => {
    const challanNumberFilter = columnFilters.challan_number || debouncedSearch;
    const params: any = { page, limit };
    if (debouncedSearch) params.search = debouncedSearch;
    if (challanNumberFilter) params.challan_number = challanNumberFilter;
    if (columnFilters.customer_id) params.customer_id = columnFilters.customer_id;
    if (columnFilters.status) params.status = columnFilters.status;
    if (columnFilters.business_code) params.business_code = columnFilters.business_code;
    if (columnFilters.challan_date) {
      const dateFilter = columnFilters.challan_date;
      if (dateFilter === '1day') {
        const d = new Date();
        d.setDate(d.getDate() - 1);
        params.date_start = d.toISOString();
      } else if (dateFilter === '1week') {
        const d = new Date();
        d.setDate(d.getDate() - 7);
        params.date_start = d.toISOString();
      } else if (dateFilter === '1month') {
        const d = new Date();
        d.setMonth(d.getMonth() - 1);
        params.date_start = d.toISOString();
      } else if (dateFilter === '1year') {
        const d = new Date();
        d.setFullYear(d.getFullYear() - 1);
        params.date_start = d.toISOString();
      } else if (dateFilter === 'custom') {
        if (customDateStart) params.date_start = new Date(customDateStart).toISOString();
        if (customDateEnd) params.date_end = new Date(customDateEnd).toISOString();
      } else {
        params.date_start = dateFilter;
      }
    }
    return params;
  }, [debouncedSearch, columnFilters, customDateStart, customDateEnd]);

  const handleExportAll = useCallback(async () => {
    return fetchAllPaginated(async (page, limit) => {
      const body = await fetchSalesChallansList(buildChallanQueryParams(page, limit));
      const rawData = body?.data;
      const items = Array.isArray(rawData) ? rawData : (rawData ? [rawData] : []);
      const totalCount = body?.pagination_data?.total_results ?? body?.pagination?.total_results;
      return { items, total: totalCount };
    });
  }, [buildChallanQueryParams]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = buildChallanQueryParams(currentPage, pageSize);

      const body = await fetchSalesChallansList(params);
      if (body) {
        const rawData = body.data;
        const result = Array.isArray(rawData) ? rawData : (rawData ? [rawData] : []);
        if (!isDesktop && currentPage > 1) {
          setData(prev => {
            const existingIds = new Set(prev.map(item => item.id));
            const newItems = result.filter((item: SalesChallan) => !existingIds.has(item.id));
            return [...prev, ...newItems];
          });
        } else {
          setData(result);
        }
        const totalCount = body.pagination_data?.total_results ?? body.pagination?.total_results ?? (currentPage > 1 ? undefined : result.length);
        if (totalCount !== undefined) {
          setTotal(totalCount);
        }
      }
    } catch (err) {
      console.error('Failed to fetch sales challans:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, debouncedSearch, columnFilters, customDateStart, customDateEnd, isDesktop]);

  useEffect(() => {
    const loadMetadata = async () => {
      try {
        const [orgRes, varRes, orderRes] = await Promise.allSettled([
          organisationService.fetchOrganisations({ limit: 100 }),
          fetchCatalogueVariants({ limit: 100 }),
          fetchSalesOrdersList({ limit: 100 }),
        ]);
        if (orgRes.status === 'fulfilled' && Array.isArray(orgRes.value)) {
          setOrganisations(orgRes.value);
        }
        if (varRes.status === 'fulfilled' && varRes.value?.data) {
          setVariants(varRes.value.data);
        }
        if (orderRes.status === 'fulfilled' && orderRes.value?.data) {
          setSalesOrders(orderRes.value.data);
        }
      } catch (err) {
        console.error('Failed to load metadata:', err);
      }
    };
    loadMetadata();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, columnFilters, setCurrentPage]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchVal);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchVal]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useRefreshOnVisible(() => {
    fetchData();
  });

  const fetchChallanDetails = useCallback(async (challanId: number) => {
    if (detailsCache[challanId] || loadingDetails[challanId]) return;
    setLoadingDetails(prev => ({ ...prev, [challanId]: true }));
    try {
      const body = await fetchSalesChallanById(challanId);
      const chData = body?.data?.challan || body?.data;
      const items = body?.data?.items || chData?.items || chData?.lines || [];

      let shipping = chData?.shipping_address || chData?.shipping_address_snapshot_json || chData?.delivery_address;
      let billing = chData?.billing_address || chData?.billing_address_snapshot_json;

      if (!shipping && chData?.customer_id) {
        try {
          const [orgRes, addrRes] = await Promise.allSettled([
            organisationService.getOrganisationById(String(chData.customer_id)),
            organisationService.getOrganisationAddresses(String(chData.customer_id)),
          ]);

          let addrs: any[] = [];
          if (addrRes.status === 'fulfilled' && addrRes.value) {
            const val: any = addrRes.value;
            if (Array.isArray(val)) addrs = val;
            else if (Array.isArray(val.addresses)) addrs = val.addresses;
          }
          if (addrs.length === 0 && orgRes.status === 'fulfilled' && orgRes.value) {
            const orgData = orgRes.value;
            if (Array.isArray(orgData.addresses)) addrs = orgData.addresses;
            else if (orgData.address) billing = orgData.address;
          }

          if (addrs.length > 0) {
            const s = addrs.find((a: any) => a.type === 'SHIPPING' || a.is_default) || addrs[0];
            const b = addrs.find((a: any) => a.type === 'BILLING' || a.is_default) || addrs[0];
            if (s) shipping = s;
            if (b) billing = b;
          }
        } catch {
          // ignore
        }
      }

      setDetailsCache(prev => ({
        ...prev,
        [challanId]: {
          ...chData,
          items,
          shipping_address: shipping,
          billing_address: billing,
        },
      }));
    } catch (err) {
      console.error('Failed to load challan lines:', err);
    } finally {
      setLoadingDetails(prev => ({ ...prev, [challanId]: false }));
    }
  }, [detailsCache, loadingDetails]);

  const handleDeleteRow = useCallback((id: number) => {
    setConfirmConfig({
      title: 'Delete Sales Challan',
      message: 'Are you sure you want to delete this sales challan?',
      onConfirm: async () => {
        setConfirmConfig(null);
        try {
          await deleteSalesChallan(id);
          showToast('Sales Challan deleted successfully', 'success');
          fetchData();
        } catch (err) {
          console.error('Failed to delete sales challan:', err);
          showToast('Failed to delete sales challan', 'error');
        }
      },
    });
  }, [fetchData, showToast]);

  const handleDeleteSelected = useCallback(() => {
    if (selectedIds.size === 0) return;
    setConfirmConfig({
      title: 'Delete Selected Challans',
      message: `Are you sure you want to delete ${selectedIds.size} selected challans?`,
      onConfirm: async () => {
        setConfirmConfig(null);
        try {
          for (const id of Array.from(selectedIds)) {
            await deleteSalesChallan(id as string | number);
          }
          setSelectedIds(new Set());
          showToast('Selected challans deleted successfully', 'success');
          fetchData();
        } catch (err) {
          console.error('Failed to delete selected challans:', err);
          showToast('Failed to delete some challans', 'error');
        }
      },
    });
  }, [selectedIds, fetchData, showToast]);

  return {
    isDesktop,
    confirmConfig,
    closeConfirm: () => setConfirmConfig(null),
    sharedProps: {
      data,
      total,
      loading,
      currentPage,
      setCurrentPage,
      pageSize,
      setPageSize,
      searchVal,
      setSearchVal,
      columnFilters,
      setColumnFilters,
      customDateStart,
      setCustomDateStart,
      customDateEnd,
      setCustomDateEnd,
      onOpenCreateModal: () => navigate(`/sales-challans/new${window.location.search}`),
      organisations,
      variants,
      salesOrders,
      selectedIds,
      setSelectedIds,
      handleDeleteRow,
      handleDeleteSelected,
      detailsCache,
      loadingDetails,
      fetchChallanDetails,
      activeBranch,
      isMultiBranch,
      availableBranches,
      onNavigate: navigate,
      onExportAll: handleExportAll,
    },
  };
}
