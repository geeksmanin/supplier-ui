import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  apiClient, 
  useMediaQuery, 
  Button, 
  Input, 
  Select, 
  ConfirmModal,
  useListKeyboardShortcuts, 
  useRefreshOnVisible 
} from '@geeksman/core-ui';
import { PurchaseOrderListDesktop } from './PurchaseOrderList.desktop';
import { PurchaseOrderListMobile } from './PurchaseOrderList.mobile';

interface PurchaseOrder {
  id: string | number;
  purchase_order_number: string;
  company_id?: number;
  branch_id?: number;
  supplier_id?: number | string;
  supplier_name?: string;
  order_date?: string;
  created_at?: string;
  status: string;
}

export const PurchaseOrderList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  
  const [data, setData] = useState<PurchaseOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  useListKeyboardShortcuts({
    onCreateNew: () => navigate(`/purchase-orders/new${window.location.search}`)
  });

  const currentPage = Number(searchParams.get('page')) || 1;
  const pageSize = Number(searchParams.get('limit')) || 10;
  const searchVal = searchParams.get('search') || '';
  const [debouncedSearch, setDebouncedSearch] = useState(searchVal);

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

  const highlightedId = searchParams.get('highlightedId');
  const refreshKey = searchParams.get('r') || '';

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
  const [formData, setFormData] = useState({
    purchase_order_number: '',
    company_id: 1,
    branch_id: 1,
    supplier_id: 1,
    status: 'DRAFT'
  });

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState<{ id: string | number; number: string } | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});
  const [debouncedColumnFilters, setDebouncedColumnFilters] = useState<Record<string, string>>({});

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedColumnFilters(columnFilters);
    }, 300);
    return () => clearTimeout(handler);
  }, [columnFilters]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/purchaseorder/purchaseorders', {
        params: {
          page: currentPage,
          limit: pageSize,
          search: debouncedSearch,
          purchase_order_number: debouncedColumnFilters.purchase_order_number || undefined,
          supplier_name: debouncedColumnFilters.supplier_name || undefined,
          status: debouncedColumnFilters.status || undefined
        }
      });
      if (res.data?.data) {
        const result = Array.isArray(res.data.data) ? res.data.data : [res.data.data];
        result.sort((a: any, b: any) => {
          const dateA = new Date(a.created_at || a.order_date || 0).getTime();
          const dateB = new Date(b.created_at || b.order_date || 0).getTime();
          if (dateA !== dateB) return dateB - dateA;
          return String(b.id || '').localeCompare(String(a.id || ''));
        });
        setData(result);
        setTotal((res.data.pagination_data?.total_results || res.data.pagination?.total_results) || result.length);
      }
    } catch (err) {
      console.error('Failed to fetch purchase orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePO = async (id: string | number) => {
    const po = data.find(item => String(item.id) === String(id));
    setDeleteTarget({ id, number: po?.purchase_order_number || String(id) });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await apiClient.delete(`/purchaseorder/purchaseorders/${deleteTarget.id}`).catch(() => {});
      setData(prev => prev.filter(item => String(item.id) !== String(deleteTarget.id)));
      fetchData();
    } catch (err) {
      console.error('Failed to delete purchase order:', err);
    } finally {
      setDeleteLoading(false);
      setDeleteTarget(null);
    }
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchVal);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchVal]);

  useEffect(() => {
    fetchData();
  }, [currentPage, pageSize, debouncedSearch, debouncedColumnFilters, refreshKey, highlightedId]);

  // Refresh data and dropdowns when the browser tab regains visibility.
  useRefreshOnVisible(() => {
    fetchData();
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/purchaseorder/purchaseorders', {
        purchase_order_number: formData.purchase_order_number,
        company_id: Number(formData.company_id),
        branch_id: Number(formData.branch_id),
        supplier_id: Number(formData.supplier_id),
        status: formData.status
      });
      setShowModal(false);
      setFormData({
        purchase_order_number: '',
        company_id: 1,
        branch_id: 1,
        supplier_id: 1,
        status: 'DRAFT'
      });
      fetchData();
    } catch (err) {
      console.error('Failed to create purchase order:', err);
      alert('Failed to create purchase order. Check console for details.');
    }
  };

  const props = {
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
    onRefreshData: fetchData,
    onOpenCreateModal: () => navigate(`/purchase-orders/new${window.location.search}`),
    onDeletePO: handleDeletePO
  };

  return (
    <>
      <style>{`
        @keyframes rowFlash {
          0% { background-color: rgba(59, 130, 246, 0.25); }
          100% { background-color: transparent; }
        }
        .row-flash-highlight {
          animation: rowFlash 2s ease-out;
        }
      `}</style>
      {isDesktop ? <PurchaseOrderListDesktop {...props} /> : <PurchaseOrderListMobile {...props} />}

      {deleteTarget && (
        <ConfirmModal
          isOpen={!!deleteTarget}
          title="Delete Purchase Order"
          message={`Are you sure you want to permanently delete Purchase Order "${deleteTarget.number}"? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          variant="danger"
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </>
  );
};

