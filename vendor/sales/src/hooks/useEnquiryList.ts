import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { apiClient, createApiClient, useListKeyboardShortcuts, useRefreshOnVisible, useToast, fetchAllPaginated } from '@geeksman/core-ui';
import { organisationService } from '@geeksman/contacts';
import type { Enquiry, EnquiryLine } from '../components/EnquiryList.types';

const salesClient = createApiClient({ suffix: '/sales', runtimeConfigKey: 'salesApiBaseUrl' });
const fetchEnquiriesPage = (params: any) => apiClient.get('/sales/enquiries', { params });

export const useEnquiryList = () => {
export const EnquiryList: React.FC = () => {
  const { showToast } = useToast();
  
  const [data, setData] = useState<Enquiry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  useListKeyboardShortcuts({
    onCreateNew: () => navigate(`/sales-enquiries/new${window.location.search}`)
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

  const [showModal, setShowModal] = useState(false);
  
  // Form state
  const [enquiryNumber, setEnquiryNumber] = useState('');
  const [companyId, setCompanyId] = useState('1');
  const [customerId, setCustomerId] = useState('');
  const [remarks, setRemarks] = useState('');
  const [lines, setLines] = useState<EnquiryLine[]>([]);

  // Metadata
  const [organisations, setOrganisations] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);

  // Line item form state (restored for interface compliance)
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [newQuantity, setNewQuantity] = useState(1);
  const [newUom, setNewUom] = useState('PCS');

  const buildEnquiryQueryParams = (page: number, limit: number) => {
    const params: any = {
      page,
      limit,
      enquiry_number: debouncedSearch
    };
    if (columnFilters.customer_id) params.customer_id = columnFilters.customer_id;
    if (columnFilters.status) params.status = columnFilters.status;
    return params;
  };

  const handleExportAll = async () => {
    return fetchAllPaginated(async (page, limit) => {
      const res = await fetchEnquiriesPage(buildEnquiryQueryParams(page, limit));
      const rawData = res.data?.data;
      const items = Array.isArray(rawData) ? rawData : (rawData ? [rawData] : []);
      const totalCount = res.data?.pagination_data?.total_results ?? res.data?.pagination?.total_results;
      return { items, total: totalCount };
    });
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = buildEnquiryQueryParams(currentPage, pageSize);

      const res = await fetchEnquiriesPage(params);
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

        // Fetch missing customer names
        const missingCustomerIds = result
          .map((enq: any) => String(enq.customer_id))
          .filter((cid: string) => cid && !organisations.some((org: any) => String(org.id) === cid));
        const uniqueMissingIds = Array.from(new Set(missingCustomerIds));

        if (uniqueMissingIds.length > 0) {
          try {
            const orgResps = await Promise.all(
              uniqueMissingIds.map((cid: string) => organisationService.getOrganisationById(cid).catch(() => null))
            );
            const loadedOrgs = orgResps.filter(Boolean);
            setOrganisations(prev => {
              const next = [...prev];
              loadedOrgs.forEach(org => {
                if (!next.some(o => String(o.id) === String(org.id))) {
                  next.push(org);
                }
              });
              return next;
            });
          } catch (err) {
            console.error('Failed to load missing customer details', err);
          }
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, columnFilters]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchVal);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchVal]);

  useEffect(() => {
    fetchData();
  }, [currentPage, pageSize, debouncedSearch, columnFilters]);

  // Refresh data and dropdowns when the browser tab regains visibility.
  // User-entered filters and form state are never touched here.
  useRefreshOnVisible(() => {
    fetchData();
  });
  const handleAddLine = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!selectedVariantId) return;
    const variant = variants.find(v => String(v.id) === selectedVariantId);
    if (!variant) return;

    setLines([...lines, {
      product_id: String(variant.product_id || ''),
      variant_id: String(variant.id),
      quantity: newQuantity,
      uom: newUom
    }]);

    setSelectedVariantId('');
    setNewQuantity(1);
  };

  const handleRemoveLine = (index: number) => {
    setLines(lines.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lines.length === 0) {
      showToast({ title: 'Validation', message: 'Add at least one line item', variant: 'warning' });
      return;
    }
    try {
      await salesClient.post('/enquiries', {
        enquiry: {
          enquiry_number: enquiryNumber,
          company_id: companyId,
          customer_id: customerId,
          enquiry_date: new Date().toISOString(),
          remarks: remarks,
          status: 'DRAFT'
        },
        lines: lines
      });
      setShowModal(false);
      setEnquiryNumber('');
      setCustomerId('');
      setRemarks('');
      setLines([]);
      fetchData();
      showToast({ title: 'Success', message: 'Enquiry created successfully', variant: 'success' });
    } catch (err) {
      console.error(err);
      showToast({ title: 'Error', message: 'Failed to create enquiry', variant: 'danger' });
    }
  };

  const sharedProps = {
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
    onOpenCreateModal: () => navigate(`/sales-enquiries/new${window.location.search}`),
    organisations,
    variants,
    customerId,
    setCustomerId,
    enquiryNumber,
    setEnquiryNumber,
    remarks,
    setRemarks,
    lines,
    handleAddLine,
    handleRemoveLine,
    selectedVariantId,
    setSelectedVariantId,
    newQuantity,
    setNewQuantity,
    newUom,
    setNewUom,
    handleSubmit,
    showModal: false,
    setShowModal,
    onExportAll: handleExportAll
  };
  return {
    sharedProps: {
      ...sharedProps,
      onNavigate: (path: string) => navigate(path),
    },
  };
};
