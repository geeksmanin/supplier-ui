import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  createApiClient,
  fetchAllPaginated,
  useListKeyboardShortcuts,
  useRefreshOnVisible,
} from '@geeksman/core-ui';

const maxxClient = createApiClient({ suffix: '/integrations' });
const poClient = createApiClient({ suffix: '/purchaseorder' });

export const fetchMaxxSyncStatus = () => maxxClient.get('/sync/maxxerp/status');
import type { PurchaseOrder, SelectedPOForReceive } from '../components/orders/PurchaseOrderList.types';

const sortPOsDesc = (items: PurchaseOrder[]) => {
  items.sort((a, b) => {
    const dateA = new Date(a.created_at || a.order_date || 0).getTime();
    const dateB = new Date(b.created_at || b.order_date || 0).getTime();
    if (dateA !== dateB) return dateB - dateA;
    return String(b.id || '').localeCompare(String(a.id || ''));
  });
  return items;
};

const mapReceiveItems = (rawItems: any[], po: PurchaseOrder) =>
  rawItems.map((it: any) => ({
    id: it.id,
    variant_id: it.variant_uuid || (it.variant_id ? String(it.variant_id) : (it.item_id ? String(it.item_id) : 'VAR-01')),
    variant_name: it.variant_name || it.item_name || it.sku_code || 'PO Line Item',
    ordered_qty: Number(it.ordered_quantity ?? it.quantity ?? it.ordered_qty ?? 1),
    accepted_qty: Number(it.ordered_quantity ?? it.quantity ?? it.ordered_qty ?? 1),
    rejected_qty: 0,
    batch_code: it.metadata?.batch_code || it.batch_code || `BATCH-${po.purchase_order_number || po.id}`,
    mrp: Number(it.unit_cost ?? it.unit_price ?? 0),
  }));

export const usePurchaseOrderList = () => {
  const [data, setData] = useState<PurchaseOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isMaxxEnabled, setIsMaxxEnabled] = useState(false);
  const [selectedPOForReceive, setSelectedPOForReceive] = useState<SelectedPOForReceive | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string | number; number: string } | null>(null);

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  useListKeyboardShortcuts({
    onCreateNew: () => navigate(`/purchase-orders/new${window.location.search}`),
  });

  const currentPage = Number(searchParams.get('page')) || 1;
  const pageSize = Number(searchParams.get('limit')) || 10;
  const searchVal = searchParams.get('search') || '';
  const [debouncedSearch, setDebouncedSearch] = useState(searchVal);
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});
  const [debouncedColumnFilters, setDebouncedColumnFilters] = useState<Record<string, string>>({});

  const highlightedId = searchParams.get('highlightedId');
  const refreshKey = searchParams.get('r') || '';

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

  useEffect(() => {
    let isMounted = true;
    fetchMaxxSyncStatus()
      .then((res) => {
        if (isMounted && res.data?.data?.enabled) setIsMaxxEnabled(true);
      })
      .catch(() => {});
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(searchVal), 300);
    return () => clearTimeout(handler);
  }, [searchVal]);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedColumnFilters(columnFilters), 300);
    return () => clearTimeout(handler);
  }, [columnFilters]);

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

  const buildPOQueryParams = useCallback(
    (page: number, limit: number) => ({
      page,
      limit,
      search: debouncedSearch,
      purchase_order_number: debouncedColumnFilters.purchase_order_number || undefined,
      supplier_name: debouncedColumnFilters.supplier_name || undefined,
      status: debouncedColumnFilters.status || undefined,
    }),
    [debouncedSearch, debouncedColumnFilters],
  );

  const fetchPOPage = useCallback(
    (page: number, limit: number) =>
      poClient.get('/purchaseorders', { params: buildPOQueryParams(page, limit) }),
    [buildPOQueryParams],
  );

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchPOPage(currentPage, pageSize);
      if (res.data?.data) {
        const result = Array.isArray(res.data.data) ? res.data.data : [res.data.data];
        setData(sortPOsDesc(result));
        setTotal((res.data.pagination_data?.total_results || res.data.pagination?.total_results) || result.length);
      }
    } catch (err) {
      console.error('Failed to fetch purchase orders:', err);
    } finally {
      setLoading(false);
    }
  }, [fetchPOPage, currentPage, pageSize]);

  const handleExportAll = useCallback(async () => {
    const all = await fetchAllPaginated(async (page, limit) => {
      const res = await fetchPOPage(page, limit);
      const raw = res.data?.data;
      const items = raw ? (Array.isArray(raw) ? raw : [raw]) : [];
      const totalCount = res.data?.pagination_data?.total_results ?? res.data?.pagination?.total_results;
      return { items, total: totalCount };
    });
    return sortPOsDesc(all);
  }, [fetchPOPage]);

  useEffect(() => {
    fetchData();
  }, [fetchData, refreshKey, highlightedId]);

  useRefreshOnVisible(() => {
    fetchData();
  });

  const handleDeletePO = (id: string | number) => {
    const po = data.find((item) => String(item.id) === String(id));
    setDeleteTarget({ id, number: po?.purchase_order_number || String(id) });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await poClient.delete(`/purchaseorders/${deleteTarget.id}`).catch(() => {});
      setData((prev) => prev.filter((item) => String(item.id) !== String(deleteTarget.id)));
      fetchData();
    } catch (err) {
      console.error('Failed to delete purchase order:', err);
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleOpenDirectReceive = async (row: PurchaseOrder) => {
    try {
      const res = await poClient.get(`/purchaseorders/${row.id}`);
      const poData = res.data?.data || row;
      const rawItems = poData.items || poData.lines || (row as any).items || [];
      const poItems = mapReceiveItems(rawItems, row);
      setSelectedPOForReceive({
        poId: row.id,
        poNumber: row.purchase_order_number || String(row.id),
        supplierId: row.supplier_id,
        supplierName: row.supplier_name,
        items: poItems.length > 0 ? poItems : [{ id: 1, variant_id: 'ITEM-01', variant_name: 'PO Inbound Stock', ordered_qty: 1, accepted_qty: 1, rejected_qty: 0, batch_code: `BATCH-${row.purchase_order_number || row.id}` }],
      });
    } catch (err) {
      console.error('Failed to load purchase order lines for receipt:', err);
      const poItems = mapReceiveItems((row as any).items || [], row);
      if (poItems.length > 0) {
        setSelectedPOForReceive({
          poId: row.id,
          poNumber: row.purchase_order_number || String(row.id),
          supplierId: row.supplier_id,
          supplierName: row.supplier_name,
          items: poItems,
        });
      }
    }
  };

  return {
    viewProps: {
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
      isMaxxEnabled,
      selectedPOForReceive,
      onCloseDirectReceive: () => setSelectedPOForReceive(null),
      onOpenDirectReceive: handleOpenDirectReceive,
      onNavigate: (path: string) => navigate(path),
      onRefreshData: fetchData,
      onOpenCreateModal: () => navigate(`/purchase-orders/new${window.location.search}`),
      onDeletePO: handleDeletePO,
      onExportAll: handleExportAll,
    },
    deleteTarget,
    setDeleteTarget,
    handleConfirmDelete,
  };
};
