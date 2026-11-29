import { useState, useCallback, useEffect } from 'react';
import { apiClient } from '@geeksman/core-ui';

export interface CustomerSubscriptionItem {
  id: string;
  subscription_name: string;
  license_number: string;
  status: string;
  start_date: string;
  end_date: string;
  quantity: number;
  product_id?: string;
  customer_id?: string;
}

export function useSubscriptionAgent(customerId?: string) {
  const [subscriptions, setSubscriptions] = useState<CustomerSubscriptionItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [renewing, setRenewing] = useState<boolean>(false);

  const fetchSubscriptions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient
        .get('/customer/subscriptions', { params: { limit: 50 } })
        .catch(async () => {
          return apiClient.get('/subscriptions', { params: { limit: 50 } });
        });

      const data = res?.data?.data || res?.data || [];
      const list = Array.isArray(data) ? data : data?.items || [];
      const mapped: CustomerSubscriptionItem[] = list.map((s: any) => ({
        id: String(s.id),
        subscription_name: s.subscription_name || s.name || s.plan_name || 'Software Subscription',
        license_number: s.license_number || s.license_key || 'UNASSIGNED',
        status: s.status || 'ACTIVE',
        start_date: s.start_date || new Date().toISOString(),
        end_date: s.end_date || new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString(),
        quantity: Number(s.quantity || s.seats || 1),
        product_id: s.product_id,
        customer_id: s.customer_id,
      }));
      setSubscriptions(mapped);
      return mapped;
    } catch (err: any) {
      console.warn('Failed to load subscriptions:', err);
      setError(err?.message || 'Failed to load subscriptions');
      setSubscriptions([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const renewSubscription = useCallback(async (subscriptionId: string) => {
    setRenewing(true);
    try {
      const res = await apiClient.post(`/subscriptions/${subscriptionId}/renew`, {});
      await fetchSubscriptions();
      return res?.data?.data || res?.data;
    } finally {
      setRenewing(false);
    }
  }, [fetchSubscriptions]);

  useEffect(() => {
    fetchSubscriptions();
  }, [fetchSubscriptions]);

  return {
    subscriptions,
    loading,
    error,
    renewing,
    fetchSubscriptions,
    renewSubscription,
  };
}
