import { useState, useCallback } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';

export interface PurchaseOrderLineItem {
  id?: number | string;
  product_id?: string | number;
  product_uuid?: string;
  variant_id?: string | number;
  variant_uuid?: string;
  sku_code?: string;
  variant_name?: string;
  item_code?: string;
  item_name?: string;
  hsn_code?: string;
  uom_id?: string | number;
  uom?: string;
  ordered_quantity: number;
  unit_cost: number;
  discount_amount?: number;
  tax_amount?: number;
  line_total: number;
  batch_id?: string;
  batch_number?: string;
  remarks?: string;
}

export interface PurchaseOrder {
  id: string | number;
  purchase_order_number: string;
  company_id?: number;
  branch_id?: number;
  business_code?: string;
  supplier_id: string | number;
  supplier_name: string;
  status: string;
  shipment_status?: string;
  stock_status?: string;
  financial_status?: string;
  invoiced_amount?: number;
  subtotal?: number;
  discount_amount?: number;
  tax_amount?: number;
  shipping_amount?: number;
  other_charges?: number;
  rounding_amount?: number;
  total_amount: number;
  currency?: string;
  notes?: string;
  order_date?: string;
  expected_receipt_date?: string;
  warehouse_id?: string;
  lines?: PurchaseOrderLineItem[];
  created_at?: string;
  updated_at?: string;
}

export interface CreatePurchaseOrderPayload {
  supplier_id: string;
  supplier_name: string;
  purchase_order_number?: string;
  order_date?: string;
  expected_receipt_date?: string;
  warehouse_id?: string;
  notes?: string;
  currency?: string;
  subtotal?: number;
  discount_amount?: number;
  tax_amount?: number;
  shipping_amount?: number;
  other_charges?: number;
  rounding_amount?: number;
  total_amount?: number;
  items: {
    product_id?: string | number;
    product_uuid?: string;
    variant_id?: string | number;
    variant_uuid?: string;
    sku_code?: string;
    variant_name?: string;
    uom_id?: string | number;
    ordered_quantity: number;
    unit_cost: number;
    line_total: number;
    tax_amount?: number;
    remarks?: string;
    batch_id?: string;
  }[];
}

export interface BuildPurchaseOrderPayloadParams {
  supplierId: string | number;
  supplierName: string;
  poNumber?: string;
  orderDate?: string;
  expectedReceiptDate?: string;
  warehouseId?: string;
  notes?: string;
  currency?: string;
  subtotal?: number;
  discountAmount?: number;
  shippingAmount?: number;
  otherCharges?: number;
  roundingAmount?: number;
  totalAmount?: number;
  taxAmount?: number;
  items: Array<{
    quantity?: number;
    packaging_size?: number;
    packaging_name?: string;
    unit_price?: number;
    variant_id?: string | number;
    variant_uuid?: string;
    product_id?: string | number;
    product_uuid?: string;
    sku_code?: string;
    product_name?: string;
    remarks?: string;
    line_total?: number;
    batch_code?: string;
    expiry_date?: string;
    [key: string]: any;
  }>;
}

export function buildCreatePurchaseOrderPayload(params: BuildPurchaseOrderPayloadParams & { seriesId?: number; seriesCode?: string }): any {
  return {
    purchase_order_number: params.poNumber?.trim() || undefined,
    series_id: params.seriesId || undefined,
    series_code: params.seriesCode || undefined,
    company_id: 1,
    branch_id: 1,
    supplier_id: String(params.supplierId),
    supplier_name: params.supplierName,
    status: 'DRAFT',
    notes: params.notes?.trim() || undefined,
    currency: params.currency || 'INR',
    subtotal: params.subtotal ?? undefined,
    discount_amount: params.discountAmount || 0,
    shipping_amount: params.shippingAmount || 0,
    other_charges: params.otherCharges || 0,
    rounding_amount: params.roundingAmount || 0,
    total_amount: params.totalAmount,
    tax_amount: params.taxAmount || 0,
    order_date: params.orderDate || undefined,
    expected_receipt_date: params.expectedReceiptDate || undefined,
    warehouse_id: params.warehouseId || undefined,
    items: params.items.map((it) => {
      const packQty = Number(it.quantity || 1);
      const size = Number(it.packaging_size || 1) > 0 ? Number(it.packaging_size || 1) : 1;
      const unitCost = Number(it.unit_price || 0);
      const numId = Number(it.variant_id);
      const isNumeric = !isNaN(numId) && numId > 0;
      const variantUuid = String(it.variant_uuid || it.variant_id || '');
      const productUuid = String(it.product_uuid || it.product_id || '');
      return {
        variant_id: isNumeric ? numId : undefined,
        variant_uuid: variantUuid || undefined,
        product_id: !isNaN(Number(it.product_id)) && Number(it.product_id) > 0 ? Number(it.product_id) : undefined,
        product_uuid: productUuid || undefined,
        sku_code: it.sku_code,
        variant_name: it.product_name,
        ordered_quantity: packQty * size, // total base units
        unit_cost: unitCost,
        tax_amount: Number(it.tax_amount || 0),
        tax_percent: Number(it.tax_percent || 0),
        hsn_code: it.hsn_code || undefined,
        remarks: it.remarks,
        line_total: Number(it.line_total || packQty * unitCost),
        batch_code: it.batch_code || undefined,
        metadata: {
          packaging: {
            name: it.packaging_name || 'Unit',
            size: size,
          },
          pack_qty: packQty,
          batch_code: it.batch_code || undefined,
          expiry_date: it.expiry_date || undefined,
        },
      };
    }),
  };
}

export async function fetchPurchaseOrderById(id: number | string): Promise<PurchaseOrder | null> {
  const res = await apiClient.get(`/purchaseorders/${id}`);
  return (res.data?.data || null) as PurchaseOrder | null;
}

export async function fetchPurchaseOrdersList(params?: Record<string, any>): Promise<PurchaseOrder[]> {
  const res = await apiClient.get('/purchaseorders', { params });
  const data = res.data?.data || res.data || [];
  return Array.isArray(data) ? data : [];
}

export function usePurchaseOrders() {
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const { showToast } = useToast();

  const fetchOrders = useCallback(async (params?: Record<string, any>) => {
    setLoading(true);
    try {
      const res = await apiClient.get('/purchaseorders', { params });
      const data = res.data?.data || res.data || [];
      const pagination = res.data?.pagination_data;
      const orderList = Array.isArray(data) ? data : [];
      setOrders(orderList);
      if (pagination?.total_results !== undefined) {
        setTotalCount(pagination.total_results);
      } else {
        setTotalCount(orderList.length);
      }
      return { data: orderList, total: pagination?.total_results ?? orderList.length };
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to fetch purchase orders', 'error');
      return { data: [], total: 0 };
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const getOrderById = useCallback(async (id: number | string) => {
    setLoading(true);
    try {
      return await fetchPurchaseOrderById(id);
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to fetch purchase order details', 'error');
      return null;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const getOrderLines = useCallback(async (id: number | string) => {
    try {
      const res = await apiClient.get(`/purchaseorders/${id}/lines`);
      return res.data?.data || res.data || [];
    } catch (err: any) {
      console.warn('Failed to fetch purchase order lines:', err);
      return [];
    }
  }, []);

  const createOrder = useCallback(async (payload: CreatePurchaseOrderPayload | any) => {
    setLoading(true);
    try {
      const res = await apiClient.post('/purchaseorders', payload);
      showToast('Purchase order created successfully', 'success');
      return res.data?.data as PurchaseOrder;
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to create purchase order', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const updateOrder = useCallback(async (id: number | string, payload: any) => {
    setLoading(true);
    try {
      const res = await apiClient.put(`/purchaseorders/${id}`, payload);
      showToast('Purchase order updated successfully', 'success');
      return res.data?.data as PurchaseOrder;
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to update purchase order', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const approveOrder = useCallback(async (id: number | string) => {
    setLoading(true);
    try {
      const res = await apiClient.put(`/purchaseorders/${id}/approve`);
      showToast('Purchase order approved successfully', 'success');
      return res.data?.data;
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to approve purchase order', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const closeOrder = useCallback(async (id: number | string) => {
    setLoading(true);
    try {
      const res = await apiClient.put(`/purchaseorders/${id}/close`);
      showToast('Purchase order closed', 'info');
      return res.data?.data;
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to close purchase order', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const cancelOrder = useCallback(async (id: number | string) => {
    setLoading(true);
    try {
      const res = await apiClient.put(`/purchaseorders/${id}/cancel`);
      showToast('Purchase order cancelled', 'info');
      return res.data?.data;
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to cancel purchase order', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const directArriveOrder = useCallback(async (id: number | string, payload: any = {}) => {
    setLoading(true);
    try {
      const res = await apiClient.post(`/purchaseorders/${id}/arrive`, payload);
      showToast('Direct arrival processed and stock updated', 'success');
      return res.data?.data;
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to process direct arrival', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const receiveOrder = useCallback(async (id: number | string, payload: any = {}) => {
    setLoading(true);
    try {
      const res = await apiClient.put(`/purchaseorders/${id}/receive`, payload);
      showToast('Purchase order marked as fully received', 'success');
      return res.data?.data;
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to receive purchase order', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const reassignBranch = useCallback(async (id: number | string, branchId: number | string) => {
    setLoading(true);
    try {
      const res = await apiClient.put(`/purchaseorders/${id}/reassign-branch`, { branch_id: branchId });
      showToast('Purchase order branch reassigned', 'success');
      return res.data?.data;
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to reassign purchase order branch', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  return {
    orders,
    totalCount,
    loading,
    fetchOrders,
    getOrderById,
    getOrderLines,
    createOrder,
    updateOrder,
    approveOrder,
    closeOrder,
    cancelOrder,
    directArriveOrder,
    receiveOrder,
    reassignBranch,
  };
}

