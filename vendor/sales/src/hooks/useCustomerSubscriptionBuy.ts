import { useState, useCallback } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';

export interface BuyCustomerSubscriptionPayload {
  owner_id?: string;
  owner_type?: string;
  subscription_name: string;
  product_id?: string;
  product_variant_id?: string;
  duration_months: number;
  quantity: number;
  unit_price?: number;
  renewal_price?: number;
  remarks?: string;
}

export function useCustomerSubscriptionBuy() {
  const { showToast } = useToast();
  const [buying, setBuying] = useState(false);

  const buyCustomerSubscription = useCallback(
    async (payload: BuyCustomerSubscriptionPayload): Promise<any> => {
      setBuying(true);
      try {
        const res = await apiClient.post('/sales/customer/subscriptions', payload);
        showToast('License purchased and activated successfully', 'success');
        return res.data?.data || res.data;
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.message || 'Failed to purchase license';
        showToast(msg, 'error');
        throw err;
      } finally {
        setBuying(false);
      }
    },
    [showToast]
  );

  return {
    buyCustomerSubscription,
    buying,
  };
}

