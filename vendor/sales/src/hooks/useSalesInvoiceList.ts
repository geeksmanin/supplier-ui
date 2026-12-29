import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import {
  apiClient,
  useMediaQuery,
  useRefreshOnVisible,
  useListKeyboardShortcuts,
  useToast,
  useBranch,
  fetchAllPaginated,
} from '@geeksman/core-ui';
import { organisationService } from '@geeksman/contacts';
import { fetchCatalogueVariants } from '@geeksman/catalogue';
import type { SalesInvoice } from '../components/SalesInvoiceList';
import {
  getSalesInvoiceById,
  fetchSalesInvoicesList,
  getSalesInvoicePostings,
  UnifiedVoucherPosting,
} from './useSalesInvoices';
import { fetchSalesOrdersList } from './useSalesOrders';

export const parseInvoiceAddressString = (val: any): string => {
  if (!val) return '';
  let obj = val;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        obj = JSON.parse(trimmed);
      } catch {
        return trimmed;
      }
    } else {
      return trimmed;
    }
  }
  if (obj && typeof obj === 'object') {
    if (Array.isArray(obj)) return obj.map((item) => parseInvoiceAddressString(item)).filter(Boolean).join(' | ');
    if (obj.full_address && typeof obj.full_address === 'string') return obj.full_address;
    if (obj.address) return parseInvoiceAddressString(obj.address);
    const parts = [
      obj.door_no || obj.doorNo || obj.flat_no || obj.building,
      obj.street || obj.street_name || obj.address_line1 || obj.line1 || obj.address1,
      obj.address_line2 || obj.line2 || obj.address2,
      obj.landmark,
      obj.area || obj.locality,
      obj.city || obj.town || obj.district,
      obj.state || obj.province,
      obj.postal_code || obj.pincode || obj.zip_code || obj.zip,
      obj.country,
    ].filter((v) => typeof v === 'string' && v.trim().length > 0);
    if (parts.length > 0) return parts.join(', ');
    const genericParts = Object.entries(obj)
      .filter(([k, v]) => typeof v === 'string' && v.trim().length > 0 && !['id', 'created_at', 'updated_at', 'deleted_at', 'type', 'is_default'].includes(k))
      .map(([, v]) => (v as string).trim());
    if (genericParts.length > 0) return genericParts.join(', ');
  }
  return String(val || '').trim();
};

export function useSalesInvoiceList() {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const { activeBranch, isMultiBranch, availableBranches } = useBranch();

  useListKeyboardShortcuts({
    onCreateNew: () => navigate(`/sales-invoices/new${window.location.search}`),
  });

  const currentPage = Number(searchParams.get('page')) || 1;
  const pageSize = Number(searchParams.get('limit')) || 10;
  const searchVal = searchParams.get('search') || '';
  const [debouncedSearch, setDebouncedSearch] = useState(searchVal);

  const columnFilters = useMemo(() => {
    const filters: Record<string, string> = {};
    for (const [key, value] of searchParams.entries()) {
      if (key.startsWith('col_')) filters[key.substring(4)] = value;
    }
    return filters;
  }, [searchParams]);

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

  const setSearchVal = (val: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (val) next.set('search', val);
      else next.delete('search');
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const setColumnFilters = (filters: any) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      for (const key of Array.from(next.keys())) {
        if (key.startsWith('col_')) next.delete(key);
      }
      const resolved = typeof filters === 'function' ? filters(columnFilters) : filters;
      for (const [key, value] of Object.entries(resolved)) {
        if (value) next.set(`col_${key}`, String(value));
      }
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const [data, setData] = useState<SalesInvoice[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [customDateStart, setCustomDateStart] = useState('');
  const [customDateEnd, setCustomDateEnd] = useState('');
  const [organisations, setOrganisations] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [salesOrders, setSalesOrders] = useState<any[]>([]);
  const [detailsCache, setDetailsCache] = useState<Record<number, any>>({});
  const [loadingDetails, setLoadingDetails] = useState<Record<number, boolean>>({});

  const highlightedId = searchParams.get('highlightedId');

  useEffect(() => {
    if (highlightedId && data.length > 0) {
      const element = document.getElementById(`row-${highlightedId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('row-flash-highlight');
        const timer = setTimeout(() => {
          element.classList.remove('row-flash-highlight');
          setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            next.delete('highlightedId');
            return next;
          }, { replace: true });
        }, 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [highlightedId, data, setSearchParams]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchVal), 300);
    return () => clearTimeout(timer);
  }, [searchVal]);

  const buildInvoiceQueryParams = useCallback((page: number, limit: number) => {
    const params: any = { page, limit };
    const invoiceNumberFilter = columnFilters.invoice_number || debouncedSearch;
    if (debouncedSearch) params.search = debouncedSearch;
    if (invoiceNumberFilter) params.invoice_number = invoiceNumberFilter;
    if (columnFilters.customer_id) params.customer_id = columnFilters.customer_id;
    if (columnFilters.status) params.status = columnFilters.status;
    if (columnFilters.business_code) params.business_code = columnFilters.business_code;
    if (columnFilters.invoice_date) {
      const df = columnFilters.invoice_date;
      const d = new Date();
      if (df === '1day') { d.setDate(d.getDate() - 1); params.date_start = d.toISOString(); }
      else if (df === '1week') { d.setDate(d.getDate() - 7); params.date_start = d.toISOString(); }
      else if (df === '1month') { d.setMonth(d.getMonth() - 1); params.date_start = d.toISOString(); }
      else if (df === '1year') { d.setFullYear(d.getFullYear() - 1); params.date_start = d.toISOString(); }
      else if (df === 'custom') {
        if (customDateStart) params.date_start = new Date(customDateStart).toISOString();
        if (customDateEnd) params.date_end = new Date(customDateEnd).toISOString();
      } else {
        params.date_start = df;
      }
    }
    return params;
  }, [debouncedSearch, columnFilters, customDateStart, customDateEnd]);

  const handleExportAll = useCallback(async () => {
    return fetchAllPaginated(async (page, limit) => {
      const body = await fetchSalesInvoicesList(buildInvoiceQueryParams(page, limit));
      const rawData = body?.data;
      const items = Array.isArray(rawData) ? rawData : rawData ? [rawData] : [];
      const totalCount = body?.pagination_data?.total_results ?? body?.pagination?.total_results;
      return { items, total: totalCount };
    });
  }, [buildInvoiceQueryParams]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = buildInvoiceQueryParams(currentPage, pageSize);

      const body = await fetchSalesInvoicesList(params);
      if (body) {
        const rawData = body.data;
        const result = Array.isArray(rawData) ? rawData : rawData ? [rawData] : [];
        if (!isDesktop && currentPage > 1) {
          setData((prev) => {
            const existingIds = new Set(prev.map((item) => item.id));
            return [...prev, ...result.filter((item) => !existingIds.has(item.id))];
          });
        } else {
          setData(result);
        }
        const totalCount = body.pagination_data?.total_results ?? body.pagination?.total_results ?? (currentPage > 1 ? undefined : result.length);
        if (totalCount !== undefined) setTotal(totalCount);
      }
    } catch (err) {
      console.error('Failed to fetch sales invoices:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, debouncedSearch, columnFilters, customDateStart, customDateEnd, isDesktop]);

  useEffect(() => {
    Promise.allSettled([
      organisationService.fetchOrganisations({ limit: 100 }),
      fetchCatalogueVariants({ limit: 100 }),
      fetchSalesOrdersList({ limit: 100 }),
    ]).then(([orgRes, varRes, orderRes]) => {
      if (orgRes.status === 'fulfilled' && Array.isArray(orgRes.value)) setOrganisations(orgRes.value);
      if (varRes.status === 'fulfilled' && varRes.value?.data) setVariants(varRes.value.data);
      if (orderRes.status === 'fulfilled' && orderRes.value?.data) setSalesOrders(orderRes.value.data);
    }).catch((err) => console.error('Failed to load invoice list metadata:', err));
  }, []);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  useRefreshOnVisible(() => {
    void fetchData();
  });

  const fetchInvoiceDetails = useCallback(async (invoiceId: number) => {
    if (detailsCache[invoiceId] || loadingDetails[invoiceId]) return;
    setLoadingDetails((prev) => ({ ...prev, [invoiceId]: true }));
    try {
      const invResData = await getSalesInvoiceById(invoiceId);
      const invData = invResData?.invoice || invResData;
      const lines = invResData?.lines || invData?.lines || [];
      let billing = invData?.billing_address || invData?.billing_address_snapshot_json;
      let shipping = invData?.shipping_address || invData?.shipping_address_snapshot_json;

      if (!billing && invData?.customer_id) {
        const [orgRes, addrRes] = await Promise.allSettled([
          organisationService.getOrganisationById(String(invData.customer_id)),
          organisationService.getOrganisationAddresses(String(invData.customer_id)),
        ]);
        let addrs: any[] = [];
        if (addrRes.status === 'fulfilled' && Array.isArray(addrRes.value)) addrs = addrRes.value;
        if (addrs.length === 0 && orgRes.status === 'fulfilled' && orgRes.value) {
          const orgData = orgRes.value as any;
          if (Array.isArray(orgData.addresses)) addrs = orgData.addresses;
          else if (orgData.address) billing = orgData.address;
        }
        if (addrs.length > 0) {
          const b = addrs.find((a: any) => a.type === 'BILLING' || a.is_default) || addrs[0];
          const s = addrs.find((a: any) => a.type === 'SHIPPING' || a.is_default) || addrs[0];
          if (b) billing = b;
          if (s) shipping = s;
        }
      }
      setDetailsCache((prev) => ({
        ...prev,
        [invoiceId]: { ...invData, lines, billing_address_snapshot_json: billing, shipping_address_snapshot_json: shipping },
      }));
    } catch (err) {
      console.error('Failed to load invoice lines:', err);
    } finally {
      setLoadingDetails((prev) => ({ ...prev, [invoiceId]: false }));
    }
  }, [detailsCache, loadingDetails]);

  const handleConvertFromOrder = async (orderId: number) => {
    try {
      setLoading(true);
      const res = await apiClient.post(`/sales/salesinvoices/convert-from-order/${orderId}`);
      showToast('Sales order converted to invoice successfully.', 'success');
      const newInvoiceId = res.data?.data?.id;
      if (newInvoiceId) {
        navigate(`/sales-invoices/${newInvoiceId}/edit${window.location.search}`);
      } else {
        await fetchData();
      }
    } catch (err: any) {
      console.error('Failed to convert sales order:', err);
      showToast(err.response?.data?.message || 'Failed to convert order to invoice.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const [postings, setPostings] = useState<UnifiedVoucherPosting[]>([]);
  const [loadingPostings, setLoadingPostings] = useState(false);

  const fetchInvoicePostings = useCallback(async (invoice: SalesInvoice) => {
    setLoadingPostings(true);
    setPostings([]);
    try {
      const list = await getSalesInvoicePostings(invoice.id);
      setPostings(list);
    } catch (err) {
      console.error('Failed to fetch postings for invoice', err);
    } finally {
      setLoadingPostings(false);
    }
  }, []);

  return {
    isDesktop,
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
    onOpenCreateModal: () => navigate(`/sales-invoices/new${window.location.search}`),
    onViewInvoice: (invoiceId: number) => navigate(`/sales-invoices/${invoiceId}${location.search || ''}`),
    onEditInvoice: (invoiceId: number) => navigate(`/sales-invoices/${invoiceId}/edit${location.search || ''}`),
    organisations,
    variants,
    salesOrders,
    handleConvertFromOrder,
    onRefresh: () => { void fetchData(); },
    detailsCache,
    loadingDetails,
    fetchInvoiceDetails,
    postings,
    loadingPostings,
    fetchInvoicePostings,
    activeBranch,
    isMultiBranch,
    availableBranches,
    onExportAll: handleExportAll,
  };
}
