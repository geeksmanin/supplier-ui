import { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  apiClient,
  useMediaQuery,
  useListKeyboardShortcuts,
  useRefreshOnVisible,
  useBranch,
  fetchAllPaginated,
} from '@geeksman/core-ui';
import { organisationService } from '@geeksman/contacts';
import { fetchSalesOrdersList, fetchSalesOrderById } from './useSalesOrders';
import { useMaxxStatus } from '../components/CreateWithMaxxAction';
import type { SalesOrder } from '../components/SalesOrderList';

const sortOrders = (items: SalesOrder[]) =>
  [...items].sort((a, b) => {
    const dateA = a.order_date ? new Date(a.order_date).getTime() : 0;
    const dateB = b.order_date ? new Date(b.order_date).getTime() : 0;
    if (dateA !== dateB) return dateB - dateA;
    const numA = a.order_number || '';
    const numB = b.order_number || '';
    return numB.localeCompare(numA, undefined, { numeric: true });
  });

export function useSalesOrderList() {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { activeBranch, isMultiBranch, availableBranches } = useBranch();
  const { isMaxxEnabled } = useMaxxStatus();

  const [data, setData] = useState<SalesOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [isCreateBannerOpen, setIsCreateBannerOpen] = useState(false);
  const [detailsCache, setDetailsCache] = useState<Record<number, any>>({});
  const [loadingDetails, setLoadingDetails] = useState<Record<number, boolean>>({});
  const [confirmConfig, setConfirmConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const [chatOrder, setChatOrder] = useState<SalesOrder | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const [holdModalConfig, setHoldModalConfig] = useState<{
    visible: boolean;
    orderId: number;
    orderNumber: string;
  } | null>(null);
  const [holdReason, setHoldReason] = useState('CREDIT_LIMIT_EXCEEDED');
  const [holdNotes, setHoldNotes] = useState('');
  const [customDateStart, setCustomDateStart] = useState('');
  const [customDateEnd, setCustomDateEnd] = useState('');

  useListKeyboardShortcuts({
    onCreateNew: () => navigate(`/sales-orders/new${window.location.search}`),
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

  const buildOrderQueryParams = useCallback((page: number, limit: number) => {
    const params: any = { page, limit };
    if (debouncedSearch) params.search = debouncedSearch;
    if (columnFilters.order_number) params.order_number = columnFilters.order_number;
    if (columnFilters.customer_name_snapshot) params.customer_name = columnFilters.customer_name_snapshot;
    if (columnFilters.customer_id) params.customer_id = columnFilters.customer_id;
    if (columnFilters.status) params.status = columnFilters.status;
    if (columnFilters.business_code) params.business_code = columnFilters.business_code;
    if (columnFilters.fulfillment_status) params.fulfillment_status = columnFilters.fulfillment_status;
    if (columnFilters.payment_status) params.payment_status = columnFilters.payment_status;
    if (columnFilters.order_date) {
      const dateFilter = columnFilters.order_date;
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
    if (columnFilters.total_amount) {
      params.total_amount_min = columnFilters.total_amount;
    }
    return params;
  }, [debouncedSearch, columnFilters, customDateStart, customDateEnd]);

  const handleExportAll = useCallback(async () => {
    const all = await fetchAllPaginated(async (page, limit) => {
      const body = await fetchSalesOrdersList(buildOrderQueryParams(page, limit));
      const rawData = body?.data;
      const items = Array.isArray(rawData) ? rawData : (rawData ? [rawData] : []);
      const totalCount = body?.pagination_data?.total_results ?? body?.pagination?.total_results;
      return { items, total: totalCount };
    });
    return sortOrders(all);
  }, [buildOrderQueryParams]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = buildOrderQueryParams(currentPage, pageSize);

      const body = await fetchSalesOrdersList(params);
      if (body) {
        const rawData = body.data;
        const rawList = Array.isArray(rawData) ? rawData : (rawData ? [rawData] : []);
        const result = sortOrders(rawList);
        if (!isDesktop && currentPage > 1) {
          setData(prev => {
            const existingIds = new Set(prev.map(item => item.id));
            const newItems = result.filter(item => !existingIds.has(item.id));
            return sortOrders([...prev, ...newItems]);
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
      console.error('Failed to fetch sales orders:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, debouncedSearch, columnFilters, customDateStart, customDateEnd, isDesktop]);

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

  const handleOpenHoldModal = useCallback((order: SalesOrder) => {
    setHoldModalConfig({
      visible: true,
      orderId: order.id,
      orderNumber: order.order_number,
    });
    setHoldReason('CREDIT_LIMIT_EXCEEDED');
    setHoldNotes('');
  }, []);

  const handlePutOnHold = useCallback(async () => {
    if (!holdModalConfig) return;
    try {
      setLoading(true);
      await apiClient.post(`/sales/salesorders/${holdModalConfig.orderId}/hold`, {
        reason: holdReason,
        notes: holdNotes,
      });
      setHoldModalConfig(null);
      await fetchData();
    } catch (err: any) {
      console.error('Failed to put order on hold:', err);
    } finally {
      setLoading(false);
    }
  }, [holdModalConfig, holdReason, holdNotes, fetchData]);

  const handleReleaseHold = useCallback(async (orderId: number) => {
    try {
      setLoading(true);
      await apiClient.post(`/sales/salesorders/${orderId}/release-hold`);
      await fetchData();
    } catch (err: any) {
      console.error('Failed to release hold:', err);
    } finally {
      setLoading(false);
    }
  }, [fetchData]);

  const handleToggleSelect = useCallback((id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleSelectAll = useCallback((checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(data.map(o => o.id)));
    } else {
      setSelectedIds(new Set());
    }
  }, [data]);

  const handleDeleteSelected = useCallback(() => {
    if (selectedIds.size === 0) return;
    setConfirmConfig({
      visible: true,
      title: 'Confirm Deletion',
      message: `Are you sure you want to delete these ${selectedIds.size} selected orders?`,
      onConfirm: async () => {
        setConfirmConfig(null);
        setLoading(true);
        try {
          await apiClient.delete('/sales/salesorders/bulk', {
            data: { ids: Array.from(selectedIds) },
          });
          setSelectedIds(new Set());
          await fetchData();
        } catch (err) {
          console.error('Failed to bulk delete orders:', err);
        } finally {
          setLoading(false);
        }
      },
    });
  }, [selectedIds, fetchData]);

  const handleDeleteAll = useCallback(() => {
    if (data.length === 0) return;
    setConfirmConfig({
      visible: true,
      title: 'Delete All Orders',
      message: 'Are you sure you want to delete ALL orders currently shown in this page?',
      onConfirm: async () => {
        setConfirmConfig(null);
        setLoading(true);
        try {
          await apiClient.delete('/sales/salesorders/bulk', {
            data: { ids: data.map(o => o.id) },
          });
          setSelectedIds(new Set());
          await fetchData();
        } catch (err) {
          console.error('Failed to delete all orders:', err);
        } finally {
          setLoading(false);
        }
      },
    });
  }, [data, fetchData]);

  const handleDeleteRow = useCallback((id: number) => {
    setConfirmConfig({
      visible: true,
      title: 'Delete Order',
      message: 'Are you sure you want to delete this order?',
      onConfirm: async () => {
        setConfirmConfig(null);
        setLoading(true);
        try {
          await apiClient.delete(`/sales/salesorders/${id}`);
          setSelectedIds(prev => {
            const next = new Set(prev);
            next.delete(id);
            return next;
          });
          await fetchData();
        } catch (err) {
          console.error('Failed to delete order:', err);
        } finally {
          setLoading(false);
        }
      },
    });
  }, [fetchData]);

  const fetchOrderDetails = useCallback(async (orderId: number) => {
    if (detailsCache[orderId] || loadingDetails[orderId]) return;
    setLoadingDetails(prev => ({ ...prev, [orderId]: true }));
    try {
      const body = await fetchSalesOrderById(orderId);
      const orderData = body?.data?.order || body?.data;
      const orderLines = body?.data?.lines || orderData?.lines || orderData?.items || [];

      let billing = orderData?.billing_address_snapshot_json || orderData?.billing_address;
      let shipping = orderData?.shipping_address_snapshot_json || orderData?.shipping_address;

      if (!billing && !shipping && orderData?.customer_id) {
        try {
          const [orgRes, addrRes] = await Promise.allSettled([
            organisationService.getOrganisationById(String(orderData.customer_id)),
            organisationService.getOrganisationAddresses(String(orderData.customer_id)),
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
            const b = addrs.find((a: any) => a.type === 'BILLING' || a.is_default) || addrs[0];
            const s = addrs.find((a: any) => a.type === 'SHIPPING' || a.is_default) || addrs[0];
            if (b) billing = b;
            if (s) shipping = s;
          }
        } catch {
          // ignore
        }
      }

      setDetailsCache(prev => ({
        ...prev,
        [orderId]: {
          ...orderData,
          lines: orderLines,
          billing_address_snapshot_json: billing,
          shipping_address_snapshot_json: shipping,
        },
      }));
    } catch (err) {
      console.error('Failed to load order lines:', err);
    } finally {
      setLoadingDetails(prev => ({ ...prev, [orderId]: false }));
    }
  }, [detailsCache, loadingDetails]);

  const handleMobileCreateClick = useCallback(() => {
    if (isMaxxEnabled) setIsActionModalOpen(true);
    else setIsCreateBannerOpen(true);
  }, [isMaxxEnabled]);

  return {
    isDesktop,
    confirmConfig,
    closeConfirm: () => setConfirmConfig(null),
    holdModalConfig,
    closeHoldModal: () => setHoldModalConfig(null),
    holdReason,
    setHoldReason,
    holdNotes,
    setHoldNotes,
    handlePutOnHold,
    chatOrder,
    isChatOpen,
    closeChat: () => setIsChatOpen(false),
    isActionModalOpen,
    setIsActionModalOpen,
    isCreateBannerOpen,
    setIsCreateBannerOpen,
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
      onOpenCreateModal: () => navigate(`/sales-orders/new${window.location.search}`),
      onOpenCreateOrgModal: () => navigate(`/organisations/new`),
      onOpenCreateProductModal: () => navigate(`/catalogue/new`),
      onOpenCreateAddressModal: () => {},
      onOpenHoldModal: handleOpenHoldModal,
      onReleaseHold: handleReleaseHold,
      onOpenChat: (order: SalesOrder) => {
        setChatOrder(order);
        setIsChatOpen(true);
      },
      selectedIds,
      setSelectedIds,
      handleToggleSelect,
      handleSelectAll,
      handleDeleteSelected,
      handleDeleteAll,
      handleDeleteRow,
      onRefresh: fetchData,
      onRefreshData: fetchData,
      activeBranch,
      isMultiBranch,
      availableBranches,
      onNavigate: navigate,
      detailsCache,
      loadingDetails,
      fetchOrderDetails,
      onMobileCreateClick: handleMobileCreateClick,
      onExportAll: handleExportAll,
    },
  };
}
