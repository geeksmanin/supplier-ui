import { useState, useCallback } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';

export interface RenewCustomerResourceInput {
  resource_type: string;
  resource_code?: string;
  desired_qty: number;
}

export interface RenewCustomerSubscriptionPayload {
  duration_months: number;
  desired_resources?: Record<string, number>;
  resources?: RenewCustomerResourceInput[];
  remarks?: string;
}

export interface CalculateCustomerRenewalPricingPayload {
  duration_months: number;
  desired_resources?: Record<string, number>;
  resources?: RenewCustomerResourceInput[];
}

export function useCustomerSubscriptionRenew() {
  const { showToast } = useToast();
  const [renewing, setRenewing] = useState(false);

  const fetchRenewalPricingQuote = useCallback(
    async (
      id: string,
      payload: CalculateCustomerRenewalPricingPayload,
      isCustomer = true
    ): Promise<any> => {
      const endpoint = isCustomer
        ? `/sales/customer/subscriptions/${id}/renewal-pricing`
        : `/sales/subscriptions/${id}/renewal-pricing`;
      const res = await apiClient.post(endpoint, payload);
      return res.data?.data || res.data;
    },
    []
  );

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
    fetchRenewalPricingQuote,
    renewCustomerSubscription,
    renewing,
  };
}
