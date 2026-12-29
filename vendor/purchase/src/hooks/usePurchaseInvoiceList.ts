import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiClient, fetchAllPaginated } from '@geeksman/core-ui';
import { usePurchaseInvoices, PurchaseInvoice } from './usePurchaseInvoices';

export interface UsePurchaseInvoiceListReturn {
  invoices: PurchaseInvoice[];
  totalCount: number;
  loading: boolean;
  searchVal: string;
  pageParam: number;
  limitParam: number;
  handleSearchChange: (newVal: string) => void;
  handlePageChange: (newPage: number) => void;
  handlePageSizeChange: (newSize: number) => void;
  handleRefresh: () => void;
  handleApprove: (id: number | string) => void;
  handleConfirmCancel: () => void;
  confirmCancelId: number | null;
  setConfirmCancelId: (id: number | null) => void;
  handleRowClick: (row: PurchaseInvoice) => void;
  handleView: (id: number | string) => void;
  handleEdit: (id: number | string) => void;
  handleCreateNew: () => void;
  onExportAll: () => Promise<PurchaseInvoice[]>;
}

export function usePurchaseInvoiceList(): UsePurchaseInvoiceListReturn {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { invoices, totalCount, loading, fetchInvoices, approveInvoice, cancelInvoice } = usePurchaseInvoices();

  const searchParam = searchParams.get('search') || '';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);
  const limitParam = parseInt(searchParams.get('limit') || '20', 10);
  const highlightedId = searchParams.get('highlightedId') || '';

  const [searchVal, setSearchVal] = useState(searchParam);
  const [confirmCancelId, setConfirmCancelId] = useState<number | null>(null);

  useEffect(() => {
    fetchInvoices({
      search: searchParam,
      page: pageParam,
      limit: limitParam,
    });
  }, [fetchInvoices, searchParam, pageParam, limitParam]);

  // Flash highlight targeted row
  useEffect(() => {
    if (highlightedId && !loading && invoices.length > 0) {
      const el = document.getElementById(`row-${highlightedId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('row-flash-highlight');
      }
    }
  }, [highlightedId, loading, invoices]);

  useEffect(() => {
    setSearchVal(searchParam);
  }, [searchParam]);

  const handleSearchChange = (newVal: string) => {
    setSearchVal(newVal);
    const newParams = new URLSearchParams(searchParams);
    if (newVal.trim()) {
      newParams.set('search', newVal.trim());
    } else {
      newParams.delete('search');
    }
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const handlePageChange = (newPage: number) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', String(newPage));
    setSearchParams(newParams);
  };

  const handlePageSizeChange = (newSize: number) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('limit', String(newSize));
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const handleRefresh = () => {
    fetchInvoices({ search: searchParam, page: pageParam, limit: limitParam });
  };

  const handleApprove = async (id: number | string) => {
    await approveInvoice(id);
    fetchInvoices({ search: searchParam, page: pageParam, limit: limitParam });
  };

  const handleConfirmCancel = async () => {
    if (!confirmCancelId) return;
    await cancelInvoice(confirmCancelId);
    setConfirmCancelId(null);
    fetchInvoices({ search: searchParam, page: pageParam, limit: limitParam });
  };

  const handleRowClick = (row: PurchaseInvoice) => {
    navigate(`/purchase-invoices/${row.id}${window.location.search}`);
  };

  const handleView = (id: number | string) => {
    navigate(`/purchase-invoices/${id}`);
  };

  const handleEdit = (id: number | string) => {
    navigate(`/purchase-invoices/${id}/edit`);
  };

  const handleCreateNew = () => {
    navigate('/purchase-invoices/new');
  };

  const handleExportAll = async (): Promise<PurchaseInvoice[]> => {
    return fetchAllPaginated<PurchaseInvoice>(async (page, limit) => {
      const res = await apiClient.get('/purchaseinvoices', {
        params: { search: searchParam, page, limit },
      });
      const items = res.data?.data || [];
      const total = res.data?.pagination_data?.total_results;
      return { items, total };
    });
  };

  return {
    invoices,
    totalCount,
    loading,
    searchVal,
    pageParam,
    limitParam,
    handleSearchChange,
    handlePageChange,
    handlePageSizeChange,
    handleRefresh,
    handleApprove,
    handleConfirmCancel,
    confirmCancelId,
    setConfirmCancelId,
    handleRowClick,
    handleView,
    handleEdit,
    handleCreateNew,
    onExportAll: handleExportAll,
  };
}
