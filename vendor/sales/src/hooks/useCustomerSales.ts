import { useState, useCallback } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';

export interface CustomerOrderLine {
  id?: string;
  product_id?: string;
  variant_id?: string;
  product_name?: string;
  quantity?: number;
  unit_price?: number;
  total_price?: number;
  [key: string]: any;
}

export interface CustomerOrder {
  id: string;
  document_number?: string;
  status?: string;
  commercial_status?: string;
  total_amount?: number;
  created_at?: string;
  lines?: CustomerOrderLine[];
  [key: string]: any;
}

export async function fetchCustomerOrdersApi(params?: Record<string, any>) {
  const res = await apiClient.get('/sales/customer/orders', { params });
  return res.data;
}

export async function createCustomerOrderApi(payload: any) {
  const res = await apiClient.post('/sales/customer/orders', payload);
  return res.data;
}

export async function fetchCustomerSubscriptionsApi(params?: Record<string, any>) {
  const res = await apiClient.get('/sales/customer/subscriptions', { params });
  return res.data;
}

export function useCustomerSales() {
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [quotations, setQuotations] = useState<any[]>([]);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [carts, setCarts] = useState<any[]>([]);
  const { showToast } = useToast();

  // ─── Orders ────────────────────────────────────────────────────────────────
  const fetchCustomerOrders = useCallback(async (): Promise<CustomerOrder[]> => {
    setLoading(true);
    try {
      const data = await fetchCustomerOrdersApi();
      const raw = data?.data ?? data;
      const list = Array.isArray(raw) ? raw : Array.isArray(raw?.items) ? raw.items : [];
      setOrders(list);
      return list;
    } catch (err) {
      console.error('[CustomerSales] Failed to fetch orders:', err);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCustomerOrderDetail = useCallback(async (orderId: string): Promise<CustomerOrder | null> => {
    setLoading(true);
    try {
      const res = await apiClient.get(`/sales/customer/orders/${orderId}`);
      return res.data?.data || res.data || null;
    } catch (err) {
      console.error('[CustomerSales] Failed to fetch order detail:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCustomerOrderTimeline = useCallback(async (orderId: string): Promise<any[]> => {
    try {
      const res = await apiClient.get(`/sales/customer/orders/${orderId}/timeline`);
      return res.data?.data || res.data || [];
    } catch {
      return [];
    }
  }, []);

  const createCustomerOrder = useCallback(async (payload: any): Promise<CustomerOrder | null> => {
    setLoading(true);
    try {
      const data = await createCustomerOrderApi(payload);
      const created = data?.data || data;
      showToast('Order placed successfully!', 'success');
      return created;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to place order';
      showToast(msg, 'error');
      console.error('[CustomerSales] Failed to create order:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  // ─── Invoices ──────────────────────────────────────────────────────────────
  const fetchCustomerInvoices = useCallback(async (): Promise<any[]> => {
    setLoading(true);
    try {
      const res = await apiClient.get('/sales/customer/invoices');
      const list = res.data?.data || res.data || [];
      setInvoices(list);
      return list;
    } catch (err) {
      console.error('[CustomerSales] Failed to fetch invoices:', err);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCustomerInvoiceDetail = useCallback(async (invoiceId: string): Promise<any | null> => {
    setLoading(true);
    try {
      const res = await apiClient.get(`/sales/customer/invoices/${invoiceId}`);
      return res.data?.data || res.data || null;
    } catch (err) {
      console.error('[CustomerSales] Failed to fetch invoice detail:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // ─── Quotations ────────────────────────────────────────────────────────────
  const fetchCustomerQuotations = useCallback(async (): Promise<any[]> => {
    setLoading(true);
    try {
      const res = await apiClient.get('/sales/customer/quotations');
      const list = res.data?.data || res.data || [];
      setQuotations(list);
      return list;
    } catch (err) {
      console.error('[CustomerSales] Failed to fetch quotations:', err);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCustomerQuotationDetail = useCallback(async (quotationId: string): Promise<any | null> => {
    setLoading(true);
    try {
      const res = await apiClient.get(`/sales/customer/quotations/${quotationId}`);
      return res.data?.data || res.data || null;
    } catch (err) {
      console.error('[CustomerSales] Failed to fetch quotation detail:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // ─── Enquiries ─────────────────────────────────────────────────────────────
  const fetchCustomerEnquiries = useCallback(async (): Promise<any[]> => {
    setLoading(true);
    try {
      const res = await apiClient.get('/sales/customer/enquiries');
      const list = res.data?.data || res.data || [];
      setEnquiries(list);
      return list;
    } catch (err) {
      console.error('[CustomerSales] Failed to fetch enquiries:', err);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCustomerEnquiryDetail = useCallback(async (enquiryId: string): Promise<any | null> => {
    setLoading(true);
    try {
      const res = await apiClient.get(`/sales/customer/enquiries/${enquiryId}`);
      return res.data?.data || res.data || null;
    } catch (err) {
      console.error('[CustomerSales] Failed to fetch enquiry detail:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const createCustomerEnquiry = useCallback(async (payload: any): Promise<any | null> => {
    setLoading(true);
    try {
      const res = await apiClient.post('/sales/customer/enquiries', payload);
      const created = res.data?.data || res.data;
      showToast('Enquiry submitted successfully!', 'success');
      return created;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to submit enquiry';
      showToast(msg, 'error');
      console.error('[CustomerSales] Failed to create enquiry:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  // ─── Wishlist ──────────────────────────────────────────────────────────────
  const fetchCustomerWishlist = useCallback(async (): Promise<any[]> => {
    setLoading(true);
    try {
      const res = await apiClient.get('/sales/customer/wishlist');
      const list = res.data?.data || res.data || [];
      setWishlist(list);
      return list;
    } catch (err) {
      console.error('[CustomerSales] Failed to fetch wishlist:', err);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const addToWishlist = useCallback(async (productId: string): Promise<boolean> => {
    try {
      await apiClient.post('/sales/customer/wishlist', { product_id: productId });
      await fetchCustomerWishlist();
      showToast('Added to wishlist', 'success');
      return true;
    } catch (err) {
      console.error('[CustomerSales] Failed to add to wishlist:', err);
      showToast('Failed to add to wishlist', 'error');
      return false;
    }
  }, [fetchCustomerWishlist, showToast]);

  const removeFromWishlist = useCallback(async (productId: string): Promise<boolean> => {
    try {
      await apiClient.delete(`/sales/customer/wishlist/${productId}`);
      await fetchCustomerWishlist();
      showToast('Removed from wishlist', 'success');
      return true;
    } catch (err) {
      console.error('[CustomerSales] Failed to remove from wishlist:', err);
      showToast('Failed to remove from wishlist', 'error');
      return false;
    }
  }, [fetchCustomerWishlist, showToast]);

  // ─── Subscriptions & Carts ─────────────────────────────────────────────────
  const fetchCustomerSubscriptions = useCallback(async (params?: Record<string, any>): Promise<any[]> => {
    setLoading(true);
    try {
      const data = await fetchCustomerSubscriptionsApi(params);
      const list = data?.data || data || [];
      setSubscriptions(list);
      return list;
    } catch (err) {
      console.error('[CustomerSales] Failed to fetch subscriptions:', err);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCustomerCarts = useCallback(async (): Promise<any[]> => {
    try {
      const res = await apiClient.get('/sales/customer/carts');
      const list = res.data?.data || res.data || [];
      setCarts(list);
      return list;
    } catch (err) {
      console.error('[CustomerSales] Failed to fetch carts:', err);
      return [];
    }
  }, []);

  return {
    loading,
    orders,
    invoices,
    quotations,
    enquiries,
    subscriptions,
    wishlist,
    carts,
    fetchCustomerOrders,
    fetchCustomerOrderDetail,
    fetchCustomerOrderTimeline,
    createCustomerOrder,
    fetchCustomerInvoices,
    fetchCustomerInvoiceDetail,
    fetchCustomerQuotations,
    fetchCustomerQuotationDetail,
    fetchCustomerEnquiries,
    fetchCustomerEnquiryDetail,
    createCustomerEnquiry,
    fetchCustomerWishlist,
    addToWishlist,
    removeFromWishlist,
    fetchCustomerSubscriptions,
    fetchCustomerCarts,
  };
}
