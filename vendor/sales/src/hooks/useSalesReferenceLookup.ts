import { useCallback } from 'react';
import { createApiClient } from '@geeksman/core-ui';
import { fetchSalesOrdersList } from './useSalesOrders';
import { fetchSalesInvoicesList } from './useSalesInvoices';
import { useSubscriptionManagement } from './useSubscriptionManagement';

const salesClient = createApiClient({
  suffix: '/sales',
  runtimeConfigKey: 'salesApiBaseUrl',
});

export interface CustomerSalesReferencesResult {
  references: Array<{ id: string; number: string; type: 'order' | 'invoice' | 'enquiry' | 'subscription'; name?: string }>;
  subscriptions: any[];
}

export function useSalesReferenceLookup() {
  const { fetchSubscriptions } = useSubscriptionManagement();

  const fetchCustomerSalesReferences = useCallback(
    async (customerId: string): Promise<CustomerSalesReferencesResult> => {
      if (!customerId) {
        return { references: [], subscriptions: [] };
      }

      const [ordersData, invoicesData, enquiriesRes, subsList] = await Promise.all([
        fetchSalesOrdersList({ customer_id: customerId, owner_id: customerId, owner_type: 'CUSTOMER', limit: 100 }),
        fetchSalesInvoicesList({ customer_id: customerId, owner_id: customerId, owner_type: 'CUSTOMER', limit: 100 }),
        salesClient.get('/enquiries', { params: { customer_id: customerId, owner_id: customerId, owner_type: 'CUSTOMER', limit: 100 } }),
        fetchSubscriptions({ customer_id: customerId, limit: 100 }),
      ]);

      const fetchedOrders = (ordersData?.data || []).map((o: any) => ({
        id: String(o.id),
        number: `${o.order_number}${o.notes ? ` - ${o.notes}` : ''}`,
        type: 'order' as const,
      }));
      const fetchedInvoices = (invoicesData?.data || []).map((i: any) => ({
        id: String(i.id),
        number: `${i.invoice_number}${i.notes ? ` - ${i.notes}` : ''}`,
        type: 'invoice' as const,
      }));
      const fetchedEnquiries = (enquiriesRes.data?.data || []).map((e: any) => ({
        id: String(e.id),
        number: `${e.enquiry_number}${e.remarks ? ` - ${e.remarks}` : ''}`,
        type: 'enquiry' as const,
      }));
      const fetchedSubscriptions = (subsList || []).map((s: any) => ({
        id: String(s.id),
        number: `${s.subscription_name} (${s.license_number || ''})`,
        name: s.subscription_name,
        type: 'subscription' as const,
      }));

      return {
        references: [...fetchedOrders, ...fetchedInvoices, ...fetchedEnquiries, ...fetchedSubscriptions],
        subscriptions: subsList || [],
      };
    },
    [fetchSubscriptions]
  );

  return { fetchCustomerSalesReferences };
}
