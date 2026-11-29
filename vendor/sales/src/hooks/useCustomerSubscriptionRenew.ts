import { useState, useCallback } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';

export interface RenewCustomerSubscriptionPayload {
  duration_months: number;
  remarks?: string;
}

export function useCustomerSubscriptionRenew() {
  const { showToast } = useToast();
  const [renewing, setRenewing] = useState(false);

  const renewCustomerSubscription = useCallback(
    async (id: string, payload: RenewCustomerSubscriptionPayload): Promise<any> => {
      setRenewing(true);
      try {
        const res = await apiClient.post(`/sales/customer/subscriptions/${id}/renew`, payload);
        showToast(`Subscription renewed successfully for ${payload.duration_months} months`, 'success');
        return res.data?.data || res.data;
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.message || 'Failed to renew subscription';
        showToast(msg, 'error');
        throw err;
      } finally {
        setRenewing(false);
      }
    },
    [showToast]
  );

  return {
    renewCustomerSubscription,
    renewing,
  };
}
