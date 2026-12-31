import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { apiClient } from '@geeksman/core-ui';
import { fetchCustomerOrdersApi, createCustomerOrderApi } from '../../../hooks/useCustomerSales';
// Dynamic import to avoid circular dependency: sales-ui -> catalogue-ui -> sales-ui (via useCustomerCart)
// useCatalogue is loaded lazily at runtime, not at module parse time.
type UseCatalogueHook = typeof import('@geeksman/catalogue')['useCatalogue'];

export interface SalesProductItem {
  id: string;
  name: string;
  sku: string;
  price: number;
  category: string;
  stock: number;
  uom: string;
  image_url?: string;
  icon?: string;
}

export interface SalesOrderItem {
  id: string;
  order_number: string;
  total_amount: number;
  status: string;
  created_at: string;
  delivery_estimate?: string;
  items_count?: number;
}

export interface PlaceOrderPayload {
  customerId?: string;
  customerName?: string;
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
    uom?: string;
  }>;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  notes?: string;
}

export function useSalesAgent(customerId?: string) {
  // Lazily resolve useCatalogue to avoid circular module init (sales ↔ catalogue)
  const useCatalogueRef = useRef<UseCatalogueHook | null>(null);
  const [catalogueModule, setCatalogueModule] = useState<{ useCatalogue: UseCatalogueHook } | null>(null);
  useEffect(() => {
    import('@geeksman/catalogue').then((m) => {
      useCatalogueRef.current = m.useCatalogue;
      setCatalogueModule({ useCatalogue: m.useCatalogue });
    });
  }, []);

  // Fall back to empty state until the catalogue module resolves
  const noop = useCallback(() => Promise.resolve([]), []);
  const activeCatalogue = catalogueModule
    ? catalogueModule.useCatalogue({ autoFetch: true, limit: 50 })
    : { items: [] as any[], loading: false, error: null, fetchProducts: noop };
  const {
    items: rawCatalogItems,
    loading: catalogLoading,
    error: catalogError,
    fetchProducts,
  } = activeCatalogue;

  const mapItem = useCallback((p: any): SalesProductItem => ({
    id: String(p.id),
    name: p.name || 'Product',
    sku: p.sku || '',
    price: Number(p.selling_price || p.mrp || 0),
    category: p.category || 'General',
    stock: 50,
    uom: p.uom || 'PCS',
    image_url: p.image_url || '',
    icon: getCategoryIcon(p.category),
  }), []);

  const catalogItems = useMemo<SalesProductItem[]>(() => {
    return rawCatalogItems.map(mapItem);
  }, [rawCatalogItems, mapItem]);

  const fetchCatalog = useCallback(
    async (searchQuery: string = ''): Promise<SalesProductItem[]> => {
      const results = await fetchProducts(searchQuery);
      return results.map(mapItem);
    },
    [fetchProducts, mapItem]
  );

  const [recentOrders, setRecentOrders] = useState<SalesOrderItem[]>([]);
  const [ordersLoading, setOrdersLoading] = useState<boolean>(false);
  const [submittingOrder, setSubmittingOrder] = useState<boolean>(false);

  // 2. Fetch recent orders for conversational order tracking
  const fetchRecentOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const resData = await fetchCustomerOrdersApi({ limit: 10 });

      const data = resData?.data || resData || [];
      const list = Array.isArray(data) ? data : data?.items || [];
      const mapped: SalesOrderItem[] = list.map((o: any) => ({
        id: String(o.id),
        order_number: o.document_number || o.order_number || `ORD-${o.id}`,
        total_amount: Number(o.total_amount || o.grand_total || o.amount || 0),
        status: o.status || o.commercial_status || 'Confirmed',
        created_at: o.created_at || new Date().toISOString(),
        delivery_estimate: o.delivery_estimate || 'Expected in 24-48 hours',
        items_count: Array.isArray(o.items) ? o.items.length : o.items_count || 1,
      }));
      setRecentOrders(mapped);
      return mapped;
    } catch (err) {
      console.warn('Failed to load orders for sales agent:', err);
      return [];
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  // 3. Place order via real backend API
  const placeOrder = useCallback(
    async (payload: PlaceOrderPayload): Promise<SalesOrderItem> => {
      setSubmittingOrder(true);
      try {
        const orderBody = {
          customer_id: payload.customerId || customerId || undefined,
          customer_name: payload.customerName,
          items: payload.items.map((i) => ({
            product_id: i.id,
            product_name: i.name,
            quantity: i.quantity,
            unit_price: i.price,
            total_price: i.quantity * i.price,
            uom: i.uom,
          })),
          subtotal: payload.subtotal,
          tax_amount: payload.taxAmount,
          total_amount: payload.totalAmount,
          notes: payload.notes || 'Order placed via Customer Sales Agent',
          channel: 'customer_portal_sales_agent',
        };

        const resData = await createCustomerOrderApi(orderBody);
        const created = resData?.data || resData || {};
        const orderResult: SalesOrderItem = {
          id: String(created.id || Date.now()),
          order_number: created.document_number || created.order_number || `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
          total_amount: Number(created.total_amount || payload.totalAmount),
          status: created.status || 'Confirmed & Processing',
          created_at: created.created_at || new Date().toISOString(),
          delivery_estimate: 'Within 24-48 hours',
          items_count: payload.items.length,
        };

        // Update local recent orders list
        setRecentOrders((prev) => [orderResult, ...prev]);
        return orderResult;
      } finally {
        setSubmittingOrder(false);
      }
    },
    [customerId]
  );

  // 4. Track order by keyword or get latest
  const trackOrder = useCallback(
    async (searchQuery?: string): Promise<SalesOrderItem | null> => {
      let orders = recentOrders;
      if (orders.length === 0) {
        orders = await fetchRecentOrders();
      }
      if (orders.length === 0) return null;

      if (!searchQuery || !searchQuery.trim()) {
        return orders[0]; // return latest
      }

      const q = searchQuery.toLowerCase().trim();
      const match = orders.find(
        (o) =>
          o.order_number.toLowerCase().includes(q) ||
          o.id.toLowerCase().includes(q) ||
          o.status.toLowerCase().includes(q)
      );

      return match || orders[0];
    },
    [recentOrders, fetchRecentOrders]
  );

  return {
    catalogItems,
    catalogLoading,
    catalogError,
    fetchCatalog,
    recentOrders,
    ordersLoading,
    fetchRecentOrders,
    submittingOrder,
    placeOrder,
    trackOrder,
  };
}

function getCategoryIcon(cat?: string): string {
  if (!cat) return '📦';
  const c = String(cat).toLowerCase();
  if (c.includes('pack') || c.includes('box')) return '📦';
  if (c.includes('tape') || c.includes('adhesive')) return '🏷️';
  if (c.includes('label')) return '🏷️';
  if (c.includes('bubble') || c.includes('film')) return '🫧';
  if (c.includes('hardware') || c.includes('tool')) return '🔧';
  if (c.includes('electric') || c.includes('cable')) return '⚡';
  return '📦';
}
