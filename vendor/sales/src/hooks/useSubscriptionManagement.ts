import { useState, useCallback, useEffect, useMemo } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';
import { fetchCustomerSubscriptionsApi } from './useCustomerSales';

export const renewSubscriptionApi = async (id: string, payload: {
  duration_months: number;
  remarks?: string;
  resources?: SubscriptionResource[];
  custom_base_renewal_price?: number;
}) => {
  const res = await apiClient.post(`/sales/subscriptions/${id}/renew`, payload);
  return res.data?.data || res.data;
};

export const assignSubscriptionApi = async (id: string, payload: {
  assigned_team_id?: string | null;
  assigned_staff_id?: string | null;
  remarks?: string;
}) => {
  const res = await apiClient.put(`/sales/subscriptions/${id}/assign`, payload);
  return res.data?.data || res.data;
};

export interface SubscriptionResource {
  id?: string;
  subscription_id?: string;
  resource_code: string;
  display_name: string;
  included_quantity: number;
  purchased_headroom: number;
  active_quantity: number;
  desired_quantity?: number;
  addon_purchase_rate: number;
  addon_renewal_rate: number;
}

export interface SubscriptionItem {
  id: string;
  customer_id: string;
  product_id: string;
  product_variant_id: string;
  subscription_name: string;
  license_number: string;
  status: 'ACTIVE' | 'EXPIRING' | 'EXPIRED' | 'CANCELLED';
  start_date: string;
  end_date: string;
  quantity: number;
  unit_price: number;
  renewal_price: number;
  cgst_rate: number;
  sgst_rate: number;
  igst_rate: number;
  parent_subscription_id?: string;
  owner_id?: string;
  owner_type?: string;
  sales_person_id?: string;
  sales_person_name?: string;
  competitor_id?: string;
  competitor_name?: string;
  assigned_team_id?: string;
  assigned_team_name?: string;
  assigned_staff_id?: string;
  assigned_staff_name?: string;
  organisation_name?: string;
  customer_name?: string;
  business_code?: string;
  remarks?: string;
  resources?: SubscriptionResource[];
  created_at?: string;
  updated_at?: string;
}

export interface SubscriptionLog {
  id: string;
  subscription_id: string;
  action_type: string;
  old_quantity: number;
  new_quantity: number;
  remarks: string;
  created_by?: string;
  created_at: string;
  metadata?: any;
}

export interface SubscriptionKpis {
  totalActive: number;
  mrvTotal: number;
  expiringCount: number;
  totalCount: number;
}

export interface FetchSubscriptionsParams {
  search?: string;
  status?: string;
  customer_id?: string;
  license_number?: string;
  assigned_team_id?: string;
  assigned_staff_id?: string;
  assignment_status?: string;
  page?: number;
  limit?: number;
  append?: boolean;
}

export interface CreateSubscriptionPayload {
  customer_id: string;
  owner_id?: string;
  owner_type?: string;
  product_id?: string;
  product_variant_id: string;
  subscription_name: string;
  license_number?: string;
  auto_generate?: boolean;
  start_date: string;
  end_date: string;
  quantity: number;
  unit_price: number;
  renewal_price: number;
  cgst_rate?: number;
  sgst_rate?: number;
  igst_rate?: number;
  sales_person_id?: string;
  competitor_id?: string;
  assigned_team_id?: string;
  assigned_staff_id?: string;
  remarks?: string;
  resources?: SubscriptionResource[];
}

export function useSubscriptionManagement(initialParams?: FetchSubscriptionsParams) {
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([]);
  const [customerSubscriptions, setCustomerSubscriptions] = useState<SubscriptionItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  // Fetch staff subscriptions directory
  const fetchSubscriptions = useCallback(async (params?: FetchSubscriptionsParams): Promise<SubscriptionItem[]> => {
    const isAppend = Boolean(params?.append);
    if (isAppend) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const queryParams: Record<string, any> = {
        limit: params?.limit || 50,
        page: params?.page || 1,
      };
      if (params?.search) queryParams.search = params.search;
      if (params?.status && params.status !== 'ALL') queryParams.status = params.status;
      if (params?.customer_id) queryParams.customer_id = params.customer_id;
      if (params?.license_number) queryParams.license_number = params.license_number;
      if (params?.assigned_team_id) queryParams.assigned_team_id = params.assigned_team_id;
      if (params?.assigned_staff_id) queryParams.assigned_staff_id = params.assigned_staff_id;
      if (params?.assignment_status && params.assignment_status !== 'all') {
        queryParams.assignment_status = params.assignment_status;
      }

      const res = await apiClient.get('/sales/subscriptions', { params: queryParams });
      const rawData = res.data?.data || res.data || [];
      const list: SubscriptionItem[] = Array.isArray(rawData) ? rawData : rawData.items || rawData.data || [];
      const totalCount =
        res.data?.meta?.pagination?.total ??
        res.data?.pagination?.total ??
        res.data?.meta?.total ??
        res.data?.total ??
        (Array.isArray(rawData) ? rawData.length : rawData.total ?? list.length);

      setSubscriptions((prev) => {
        if (!isAppend) return list;
        const existingIds = new Set(prev.map((item) => item.id));
        const nextItems = list.filter((item) => !existingIds.has(item.id));
        return [...prev, ...nextItems];
      });
      setTotal(Number(totalCount) || 0);
      return list;
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to fetch subscriptions';
      console.error('[useSubscriptionManagement] fetch error:', err);
      setError(msg);
      return [];
    } finally {
      if (isAppend) {
        setLoadingMore(false);
      } else {
        setLoading(false);
      }
    }
  }, []);

  // Fetch customer-scoped subscriptions
  const fetchCustomerSubscriptions = useCallback(async (params?: Record<string, any>): Promise<SubscriptionItem[]> => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCustomerSubscriptionsApi({ limit: 50, ...params });
      const rawData = data?.data || data || [];
      const list: SubscriptionItem[] = Array.isArray(rawData) ? rawData : rawData.items || [];
      setCustomerSubscriptions(list);
      return list;
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to fetch customer subscriptions';
      console.error('[useSubscriptionManagement] customer fetch error:', err);
      setError(msg);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Create new subscription with negotiated rates and addons
  const createSubscription = useCallback(async (payload: CreateSubscriptionPayload): Promise<SubscriptionItem | null> => {
    setLoading(true);
    try {
      const res = await apiClient.post('/sales/subscriptions', payload);
      const created: SubscriptionItem = res.data?.data || res.data;
      showToast('Subscription created and activated successfully', 'success');
      await fetchSubscriptions();
      return created;
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to create subscription';
      showToast(msg, 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchSubscriptions, showToast]);

  // Update existing subscription
  const updateSubscription = useCallback(async (id: string, payload: Partial<CreateSubscriptionPayload>): Promise<SubscriptionItem | null> => {
    setLoading(true);
    try {
      const res = await apiClient.put(`/sales/subscriptions/${id}`, payload);
      const updated: SubscriptionItem = res.data?.data || res.data;
      showToast('Subscription updated successfully', 'success');
      await fetchSubscriptions();
      return updated;
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to update subscription';
      showToast(msg, 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchSubscriptions, showToast]);

  // Calculate pricing quote dynamically
  const calculatePricing = useCallback(async (payload: any): Promise<any> => {
    try {
      const res = await apiClient.post('/sales/subscriptions/calculate-pricing', payload);
      return res.data?.data || res.data;
    } catch (err: any) {
      console.error('[useSubscriptionManagement] calculate pricing error:', err);
      throw err;
    }
  }, []);

  // Renew subscription with custom duration
  const renewSubscription = useCallback(async (id: string, payload: {
    duration_months: number;
    remarks?: string;
    resources?: SubscriptionResource[];
    custom_base_renewal_price?: number;
  }): Promise<any> => {
    setLoading(true);
    try {
      const data = await renewSubscriptionApi(id, payload);
      showToast(`Subscription renewed successfully for ${payload.duration_months} months`, 'success');
      await fetchSubscriptions();
      return data;
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to renew subscription';
      showToast(msg, 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchSubscriptions, showToast]);

  // Assign staff & team
  const assignSubscription = useCallback(async (id: string, payload: {
    assigned_team_id?: string;
    assigned_staff_id?: string;
    remarks?: string;
  }): Promise<any> => {
    setLoading(true);
    try {
      const data = await assignSubscriptionApi(id, payload);
      showToast('Staff assignment updated successfully', 'success');
      await fetchSubscriptions();
      return data;
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to assign staff';
      showToast(msg, 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchSubscriptions, showToast]);

  // Cancel subscription with reason
  const cancelSubscription = useCallback(async (id: string, remarks: string): Promise<any> => {
    setLoading(true);
    try {
      const res = await apiClient.post(`/sales/subscriptions/${id}/cancel`, { remarks });
      showToast('Subscription cancelled', 'info');
      await fetchSubscriptions();
      return res.data?.data || res.data;
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to cancel subscription';
      showToast(msg, 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchSubscriptions, showToast]);

  // Fetch chronological audit logs
  const fetchSubscriptionLogs = useCallback(async (id: string): Promise<SubscriptionLog[]> => {
    try {
      const res = await apiClient.get(`/sales/subscriptions/${id}/logs`);
      const rawData = res.data?.data || res.data || [];
      return Array.isArray(rawData) ? rawData : rawData.items || [];
    } catch (err: any) {
      console.error('[useSubscriptionManagement] fetch logs error:', err);
      return [];
    }
  }, []);

  // Compute live KPIs from loaded subscriptions
  const kpis: SubscriptionKpis = useMemo(() => {
    const list = subscriptions.length > 0 ? subscriptions : customerSubscriptions;
    let active = 0;
    let mrv = 0;
    let expiring = 0;
    const now = new Date();
    const thirtyDaysAhead = new Date(now.getTime() + 30 * 24 * 3600 * 1000);

    list.forEach((sub) => {
      const isSubActive = sub.status === 'ACTIVE' || sub.status === 'EXPIRING';
      if (isSubActive) {
        active += 1;
        // Annual rate divided by 12, or monthly rate
        const price = Number(sub.unit_price || 0) * (Number(sub.quantity) || 1);
        mrv += Math.round(price / 12);
      }
      if (sub.status === 'EXPIRING' || (sub.end_date && new Date(sub.end_date) <= thirtyDaysAhead && new Date(sub.end_date) >= now)) {
        expiring += 1;
      }
    });

    return {
      totalActive: active,
      mrvTotal: mrv,
      expiringCount: expiring,
      totalCount: list.length,
    };
  }, [subscriptions, customerSubscriptions]);

  // Auto-fetch on mount if initial params provided
  useEffect(() => {
    if (initialParams) {
      fetchSubscriptions(initialParams);
    }
  }, [fetchSubscriptions, initialParams]);

  return {
    subscriptions,
    customerSubscriptions,
    total,
    loading,
    loadingMore,
    error,
    kpis,
    fetchSubscriptions,
    fetchCustomerSubscriptions,
    createSubscription,
    updateSubscription,
    calculatePricing,
    renewSubscription,
    assignSubscription,
    cancelSubscription,
    fetchSubscriptionLogs,
  };
}
