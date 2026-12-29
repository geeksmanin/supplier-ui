import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { apiClient, createApiClient, useListKeyboardShortcuts, useRefreshOnVisible, useToast, useBranch, fetchAllPaginated } from '@geeksman/core-ui';
import { organisationService } from '@geeksman/contacts';
import type { Quotation, QuotationLine } from '../components/QuotationList.types';

const salesClient = createApiClient({ suffix: '/sales', runtimeConfigKey: 'salesApiBaseUrl' });
const fetchQuotationsPage = (params: any) => salesClient.get('/quotations', { params });

export const useQuotationList = () => {
  const { activeBranch, isMultiBranch, availableBranches } = useBranch();
  const { showToast } = useToast();
  
  const [data, setData] = useState<Quotation[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  useListKeyboardShortcuts({
    onCreateNew: () => navigate(`/sales-quotations/new${window.location.search}`)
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

  const setSearchVal = (val: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (val) next.set('search', val);
      else next.delete('search');
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const setColumnFilters = (filters: any) => {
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

  const [showVersionModal, setShowVersionModal] = useState(false);
  const [selectedQuotationNum, setSelectedQuotationNum] = useState('');
  const [versionsList, setVersionsList] = useState<Quotation[]>([]);

  const [customDateStart, setCustomDateStart] = useState('');
  const [customDateEnd, setCustomDateEnd] = useState('');

  // Metadata
  const [organisations, setOrganisations] = useState<any[]>([]);
  const [orgMap, setOrgMap] = useState<Record<string, { name: string }>>({});
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({});

  const fetchStatusCounts = async () => {
    try {
      const params: any = {};
      if (debouncedSearch) params.search = debouncedSearch;
      if (columnFilters.customer_id) params.customer_id = columnFilters.customer_id;
      if (columnFilters.customer_name) params.customer_name = columnFilters.customer_name;
      if (columnFilters.business_code) params.business_code = columnFilters.business_code;
      const res = await apiClient.get('/sales/quotations/status-counts', { params });
      if (res.data?.data) {
        setStatusCounts(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch quotation status counts:', err);
    }
  };

  const buildQuotationQueryParams = (page: number, limit: number) => {
    const params: any = { page, limit };
    if (columnFilters.status !== 'CANCELLED') {
      params.is_active = true;
    }
    if (debouncedSearch) {
      params.search = debouncedSearch;
    }
    if (columnFilters.quotation_number) params.quotation_number = columnFilters.quotation_number;
    if (columnFilters.customer_id) params.customer_id = columnFilters.customer_id;
    if (columnFilters.customer_name_snapshot) params.customer_name = columnFilters.customer_name_snapshot;
    if (columnFilters.customer_name) params.customer_name = columnFilters.customer_name;
    if (columnFilters.status) params.status = columnFilters.status;
    if (columnFilters.business_code) params.business_code = columnFilters.business_code;
    if (columnFilters.quotation_date) {
      const dateFilter = columnFilters.quotation_date;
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
  };

  const handleExportAll = async () => {
    return fetchAllPaginated(async (page, limit) => {
      const res = await fetchQuotationsPage(buildQuotationQueryParams(page, limit));
      const rawData = res.data?.data;
      const items = Array.isArray(rawData) ? rawData : (rawData ? [rawData] : []);
      const totalCount = res.data?.pagination_data?.total_results ?? res.data?.pagination?.total_results;
      return { items, total: totalCount };
    });
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = buildQuotationQueryParams(currentPage, pageSize);

      const res = await fetchQuotationsPage(params);
      if (res.data) {
        const rawData = res.data.data;
        const result = Array.isArray(rawData) ? rawData : (rawData ? [rawData] : []);
        if (currentPage > 1 && false) {
          setData(prev => {
            const existingIds = new Set(prev.map(item => item.id));
            const newItems = result.filter(item => !existingIds.has(item.id));
            return [...prev, ...newItems];
          });
        } else {
          setData(result);
        }
        const totalCount = res.data.pagination_data?.total_results ?? res.data.pagination?.total_results ?? (currentPage > 1 ? undefined : result.length);
        if (totalCount !== undefined) {
          setTotal(totalCount);
        }

        // On-demand fetch customer organisation names for rows where customer_name_snapshot is empty
        const missingOrgIds = Array.from(new Set(
          result
            .filter(item => !item.customer_name_snapshot && item.customer_id)
            .map(item => String(item.customer_id))
            .filter(id => !orgMap[id])
        ));

        if (missingOrgIds.length > 0) {
          Promise.allSettled(
            missingOrgIds.map(id => organisationService.getOrganisationById(id).catch(() => null))
          ).then(settled => {
            const updates: Record<string, { name: string }> = {};
            settled.forEach((res, i) => {
              if (res.status === 'fulfilled' && res.value) {
                const org = res.value;
                updates[missingOrgIds[i]] = { name: org.name || org.legal_name || `Customer #${missingOrgIds[i]}` };
              }
            });
            if (Object.keys(updates).length > 0) {
              setOrgMap(prev => ({ ...prev, ...updates }));
            }
          });
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadMetadata = async () => {
    try {
      const orgList = await organisationService.searchOrganisations('', { limit: 1000 });
      if (Array.isArray(orgList)) setOrganisations(orgList);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadMetadata();
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchVal);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchVal]);

  useEffect(() => {
    fetchData();
  }, [currentPage, pageSize, debouncedSearch, columnFilters, customDateStart, customDateEnd]);

  useEffect(() => {
    fetchStatusCounts();
  }, [debouncedSearch, columnFilters.customer_id, columnFilters.customer_name]);

  // Refresh data when the browser tab regains visibility.
  useRefreshOnVisible(() => {
    fetchData();
    fetchStatusCounts();
  });

  const handleViewVersions = async (number: string) => {
    setSelectedQuotationNum(number);
    try {
      const res = await apiClient.get(`/sales/quotations/number/${number}/versions`);
      if (res.data?.data) {
        setVersionsList(res.data.data);
        setShowVersionModal(true);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to load quotation versions', 'error');
    }
  };

  const sharedProps = {
    data,
    total,
    statusCounts,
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
    organisations,
    orgMap,
    handleViewVersions,
    showVersionModal,
    setShowVersionModal,
    selectedQuotationNum,
    versionsList,
    onOpenConvertModal: (q: Quotation) => {
      setSelectedQuotationForConvert(q);
      setShowConvertModal(true);
    },
    onRefresh: () => {
      fetchData();
      fetchStatusCounts();
    },
    onExportAll: handleExportAll
  };

  const [showConvertModal, setShowConvertModal] = useState(false);
  const [selectedQuotationForConvert, setSelectedQuotationForConvert] = useState<Quotation | null>(null);
  return {
    sharedProps: {
      ...sharedProps,
      activeBranch,
      isMultiBranch,
      availableBranches,
      onNavigate: (path: string) => navigate(path),
    },
    convertModalOpen: showConvertModal,
    setConvertModalOpen: setShowConvertModal,
    quotationToConvert: selectedQuotationForConvert,
    setQuotationToConvert: setSelectedQuotationForConvert,
    fetchData,
  };
};
