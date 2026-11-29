import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiClient, SelectOption, useToast, useRefreshOnVisible, useMediaQuery, ImageUpload } from '@geeksman/core-ui';
import { InventoryOrderListDesktop } from './InventoryOrderList.desktop';
import { InventoryOrderListMobile } from './InventoryOrderList.mobile';

const INVENTORY_ORDER_STATUS_CREATED = 'created' as const;
const QC_TYPE_PASS = 'pass' as const;
const QC_TYPE_FAIL = 'fail' as const;
const BATCH_ENTITY_TYPE_VARIANT = 'variant' as const;
const ENTITY_TYPE_INVENTORY_ORDER = 'inventory_order' as const;

interface EntityAttachment {
  id: number;
  file_name: string;
  file_url: string;
}

type InventoryOrderStatus = typeof INVENTORY_ORDER_STATUS_CREATED;
type QCType = typeof QC_TYPE_PASS | typeof QC_TYPE_FAIL;
type NullableString = string | { String: string; Valid: boolean } | null;
type NullableInt = number | { Int64: number; Valid: boolean } | null;
type NullableTime = string | { Time: string; Valid: boolean } | null;

const formatNullableTime = (val: NullableTime | undefined): string => {
  if (val === null || val === undefined) return '—';
  const raw = typeof val === 'object' && 'Valid' in val
    ? (val.Valid ? val.Time : '')
    : String(val);
  if (!raw) return '—';
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString();
};

interface InventoryOrderItem {
  id: number;
  inventory_order_id: number;
  variant_id: string;
  sku_code: string;
  batch_id: NullableInt;
  location_id: string;
  qc_type: QCType;
  quantity: number;
}

interface InventoryOrder {
  id: number;
  order_number: string;
  customer_name: string;
  customer_phone: NullableString;
  customer_email: NullableString;
  customer_address: NullableString;
  status: InventoryOrderStatus;
  total_quantity: number;
  created_at?: NullableTime;
  created_by?: NullableString;
  items?: InventoryOrderItem[];
}

interface BatchOption {
  id: number;
  name: string;
}

export const InventoryOrderList: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const searchValFromUrl = searchParams.get('search') || '';
  const statusFromUrl = searchParams.get('status') || '';
  const currentPage = Number(searchParams.get('page')) || 1;
  const pageSize = Number(searchParams.get('limit')) || 10;
  const highlightedId = searchParams.get('highlightedId');

  const [searchVal, setSearchVal] = useState(searchValFromUrl);
  const [statusFilter, setStatusFilter] = useState(statusFromUrl);
  const [data, setData] = useState<InventoryOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [showSidebar, setShowSidebar] = useState(false);
  const [activeOrder, setActiveOrder] = useState<InventoryOrder | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [locations, setLocations] = useState<SelectOption[]>([]);
  const [batchesByVariant, setBatchesByVariant] = useState<Record<string, BatchOption[]>>({});
  const [orderAttachments, setOrderAttachments] = useState<EntityAttachment[]>([]);
  const [attachmentUrls, setAttachmentUrls] = useState<string[]>([]);
  const [syncingAttachments, setSyncingAttachments] = useState(false);

  const isDesktop = useMediaQuery('(min-width: 768px)');

  const fetchLocations = async () => {
    try {
      const res = await apiClient.get('/locations?limit=1000');
      if (res.data?.data) {
        setLocations(res.data.data.map((l: { id: string; name: string; code: string }) => ({
          value: l.id,
          label: `${l.name} (${l.code})`
        })));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBatchesForVariant = async (variantId: string) => {
    const key = String(variantId);
    if (batchesByVariant[key]) return batchesByVariant[key];

    try {
      const res = await apiClient.get('/batch/batchs', {
        params: {
          page: 1,
          limit: 100,
          entity_type: BATCH_ENTITY_TYPE_VARIANT,
          entity_id: key
        }
      });
      const list = res.data?.data
        ? (Array.isArray(res.data.data) ? res.data.data : [res.data.data]) as BatchOption[]
        : [];
      setBatchesByVariant(prev => ({ ...prev, [key]: list }));
      return list;
    } catch (err) {
      console.error(err);
      return [];
    }
  };
  const fetchOrderAttachments = async (orderId: number) => {
    try {
      const res = await apiClient.get('/erp/attachments', {
        params: {
          entity_type: ENTITY_TYPE_INVENTORY_ORDER,
          entity_id: String(orderId)
        }
      });
      const list = (res.data?.data || []) as EntityAttachment[];
      setOrderAttachments(list);
      setAttachmentUrls(list.map((attachment) => attachment.file_url));
    } catch (err) {
      console.error(err);
      setOrderAttachments([]);
      setAttachmentUrls([]);
    }
  };

  const handleAttachmentChange = async (urls: string[]) => {
    if (!activeOrder || syncingAttachments) return;

    const previousUrls = new Set(attachmentUrls);
    const nextUrls = new Set(urls);
    setSyncingAttachments(true);

    try {
      for (const url of urls) {
        if (previousUrls.has(url)) continue;
        await apiClient.post('/erp/attachments', {
          entity_type: ENTITY_TYPE_INVENTORY_ORDER,
          entity_id: String(activeOrder.id),
          file_name: url.split('/').pop() || 'attachment',
          file_url: url
        });
      }

      for (const attachment of orderAttachments) {
        if (nextUrls.has(attachment.file_url)) continue;
        await apiClient.delete(`/erp/attachments/${attachment.id}`);
      }

      await fetchOrderAttachments(activeOrder.id);
      showToast('Attachments updated', 'success');
    } catch (err: any) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to update attachments', 'error');
      await fetchOrderAttachments(activeOrder.id);
    } finally {
      setSyncingAttachments(false);
    }
  };

  const fetchOrderById = async (orderId: number): Promise<InventoryOrder | null> => {
    try {
      const res = await apiClient.get(`/inventory/inventory-orders/${orderId}`);
      return res.data?.data ?? null;
    } catch (err) {
      console.error(err);
      showToast('Failed to load inventory order details', 'error');
      return null;
    }
  };

  const prefetchBatchesForItems = async (items: InventoryOrderItem[]) => {
    const variantIds = [...new Set(items.map(item => item.variant_id).filter(Boolean))];
    await Promise.all(variantIds.map(variantId => fetchBatchesForVariant(variantId)));
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = {
        page: currentPage,
        limit: pageSize
      };
      if (searchValFromUrl) params.search = searchValFromUrl;
      if (statusFromUrl) params.status = statusFromUrl;

      const res = await apiClient.get('/inventory/inventory-orders', { params });
      if (res.data?.data) {
        const result = Array.isArray(res.data.data) ? res.data.data : [res.data.data];
        setData(result);
        setTotal((res.data.pagination_data?.total_results || res.data.pagination?.total_results) || result.length);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to load inventory orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  useEffect(() => {
    setSearchVal(searchValFromUrl);
    setStatusFilter(statusFromUrl);
  }, [searchValFromUrl, statusFromUrl]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchVal !== searchValFromUrl || statusFilter !== statusFromUrl) {
        setSearchParams(prev => {
          const next = new URLSearchParams(prev);
          if (searchVal) next.set('search', searchVal);
          else next.delete('search');
          if (statusFilter) next.set('status', statusFilter);
          else next.delete('status');
          next.set('page', '1');
          return next;
        }, { replace: true });
      }
    }, 300);
    return () => clearTimeout(handler);
  }, [searchVal, statusFilter, searchValFromUrl, statusFromUrl, setSearchParams]);

  useEffect(() => {
    fetchData();
  }, [currentPage, pageSize, searchValFromUrl, statusFromUrl]);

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

  useRefreshOnVisible(() => {
    fetchData();
  });

  const openOrderDetail = async (order: InventoryOrder) => {
    setLoadingDetail(true);
    setShowSidebar(true);
    const details = await fetchOrderById(order.id);
    if (details) {
      if (details.items?.length) {
        await prefetchBatchesForItems(details.items);
      }
      await fetchOrderAttachments(order.id);
      setActiveOrder(details);
    } else {
      setShowSidebar(false);
      setActiveOrder(null);
      setOrderAttachments([]);
      setAttachmentUrls([]);
    }
    setLoadingDetail(false);
  };

  const closeSidebar = () => {
    setShowSidebar(false);
    setActiveOrder(null);
    setLoadingDetail(false);
    setOrderAttachments([]);
    setAttachmentUrls([]);
  };

  const formatNullableString = (val: NullableString): string => {
    if (val == null) return '';
    if (typeof val === 'string') return val;
    return val.Valid ? val.String : '';
  };

  const formatNullableInt = (val: NullableInt): number | null => {
    if (val == null) return null;
    if (typeof val === 'number') return val;
    return val.Valid ? val.Int64 : null;
  };

  const resolveLocLabel = (val: string) => {
    const found = locations.find(l => l.value === val);
    return found ? found.label : val;
  };

  const resolveBatchName = (variantId: string, batchId: NullableInt): string => {
    const id = formatNullableInt(batchId);
    if (!id) return '—';
    const batches = batchesByVariant[variantId] || [];
    const found = batches.find(b => b.id === id);
    return found ? found.name : String(id);
  };

  const [performingAction, setPerformingAction] = useState(false);

  const handleApproveOrder = async (orderId: number) => {
    setPerformingAction(true);
    try {
      await apiClient.post(`/inventory/inventory-orders/${orderId}/approve`);
      showToast('Order approved successfully', 'success');
      fetchData();
      const updated = await fetchOrderById(orderId);
      if (updated) {
        setActiveOrder(updated);
      } else {
        closeSidebar();
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to approve inventory order', 'error');
    } finally {
      setPerformingAction(false);
    }
  };

  const handleCancelOrder = async (orderId: number) => {
    setPerformingAction(true);
    try {
      await apiClient.post(`/inventory/inventory-orders/${orderId}/cancel`);
      showToast('Order cancelled successfully', 'success');
      fetchData();
      const updated = await fetchOrderById(orderId);
      if (updated) {
        setActiveOrder(updated);
      } else {
        closeSidebar();
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to cancel inventory order', 'error');
    } finally {
      setPerformingAction(false);
    }
  };

  const onCreateOrder = () => {
    navigate(`/inventory-orders/new${window.location.search}`);
  };

  const sharedProps = {
    performingAction,
    handleApproveOrder,
    handleCancelOrder,
    data,
    total,
    loading,
    searchVal,
    setSearchVal,
    statusFilter,
    setStatusFilter,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    fetchData,
    openOrderDetail,
    onCreateOrder,
    showSidebar,
    closeSidebar,
    activeOrder,
    loadingDetail,
    resolveLocLabel,
    resolveBatchName,
    formatNullableString,
    formatNullableTime,
    isDesktop,
    attachmentUrls,
    handleAttachmentChange,
    syncingAttachments,
  };

  if (isDesktop) {
    return <InventoryOrderListDesktop {...(sharedProps as any)} />;
  }

  return <InventoryOrderListMobile {...(sharedProps as any)} />;
};
