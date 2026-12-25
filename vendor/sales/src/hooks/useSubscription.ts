import { useCallback, useState } from 'react';
import { createApiClient } from '@geeksman/core-ui';

const salesClient = createApiClient({
  suffix: '/sales',
  runtimeConfigKey: 'salesApiBaseUrl',
});

const hrClient = createApiClient({
  suffix: '/hr',
  runtimeConfigKey: 'hrApiBaseUrl',
});

export async function fetchHRTeamsList(limit = 1000): Promise<any[]> {
  const res = await hrClient.get('/teams', { params: { limit } });
  const list = res.data?.data || res.data || [];
  return Array.isArray(list) ? list : [];
}

export async function fetchHRStaffList(): Promise<any[]> {
  const res = await hrClient.get('/staff');
  const list = res.data?.data || res.data || [];
  return Array.isArray(list) ? list : [];
}

/**
 * Reusable hook for loading and refreshing HR staff (/hr/staff) without direct API calls in components.
 */
export function useHRStaffList(initialStaff: any[] = []) {
  const [staffList, setStaffList] = useState<any[]>(initialStaff);
  const [loadingStaff, setLoadingStaff] = useState(false);

  const refreshStaff = useCallback(async () => {
    setLoadingStaff(true);
    try {
      const list = await fetchHRStaffList();
      setStaffList(list);
      return list;
    } finally {
      setLoadingStaff(false);
    }
  }, []);

  return { staffList, setStaffList, loadingStaff, refreshStaff };
}

export interface SubscriptionQueryParams {
  search?: string;
  status?: string;
  customer_id?: string;
  owner_id?: string;
  owner_type?: string;
  license_number?: string;
  subscription_name?: string;
  sales_person_id?: string;
  competitor_id?: string;
  assigned_team_id?: string;
  assigned_staff_id?: string;
  assignment_status?: string;
  business_code?: string;
  start_date?: string;
  end_date?: string;
  page?: number;
  limit?: number;
  [key: string]: any;
}

export async function fetchSubscriptionsList(params?: SubscriptionQueryParams) {
  const res = await salesClient.get('/subscriptions', { params });
  return res.data;
}

export async function fetchSubscriptionById(id: string | number) {
  const res = await salesClient.get(`/subscriptions/${id}`);
  return res.data;
}

export async function createSubscriptionRecord(payload: Record<string, any>) {
  const res = await salesClient.post('/subscriptions', payload);
  return res.data;
}

export async function updateSubscriptionRecord(id: string | number, payload: Record<string, any>) {
  const res = await salesClient.put(`/subscriptions/${id}`, payload);
  return res.data;
}

export async function deleteSubscriptionRecord(id: string | number) {
  const res = await salesClient.delete(`/subscriptions/${id}`);
  return res.data;
}

export async function cancelSubscriptionRecord(id: string | number) {
  const res = await salesClient.post(`/subscriptions/${id}/cancel`);
  return res.data;
}

export async function runSubscriptionExpiryCheck() {
  const res = await salesClient.post('/subscriptions/run-expiry-check');
  return res.data;
}

export function extractSubscriptionsArray(body: any): any[] {
  const raw = body?.data ?? body ?? [];
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.items)) return raw.items;
  if (Array.isArray(raw?.data)) return raw.data;
  return [];
}

export function useSubscription() {
  const fetchSubscriptions = useCallback(
    (params?: SubscriptionQueryParams) => fetchSubscriptionsList(params),
    []
  );

  const fetchSubscriptionsByCustomer = useCallback(
    async (customerId: string, params?: SubscriptionQueryParams) => {
      const body = await fetchSubscriptionsList({ customer_id: customerId, limit: 100, ...params });
      return extractSubscriptionsArray(body);
    },
    []
  );

  const getSubscriptionById = useCallback(
    (id: string | number) => fetchSubscriptionById(id),
    []
  );

  const createSubscription = useCallback(
    (payload: Record<string, any>) => createSubscriptionRecord(payload),
    []
  );

  const updateSubscription = useCallback(
    (id: string | number, payload: Record<string, any>) => updateSubscriptionRecord(id, payload),
    []
  );

  const deleteSubscription = useCallback(
    (id: string | number) => deleteSubscriptionRecord(id),
    []
  );

  return {
    fetchSubscriptions,
    fetchSubscriptionsByCustomer,
    getSubscriptionById,
    createSubscription,
    updateSubscription,
    deleteSubscription,
  };
}
