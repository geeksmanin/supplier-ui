import { useCallback } from 'react';
import { createApiClient } from '@geeksman/core-ui';

const salesClient = createApiClient({
  suffix: '/sales',
  runtimeConfigKey: 'salesApiBaseUrl',
});

function normalizeStaffPhone(raw: unknown): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length >= 10) return digits.slice(-10);
  return digits.length >= 7 ? digits : '';
}

function normalizeStaffName(s: any): string {
  const raw =
    s?.display_name ||
    `${s?.first_name || ''} ${s?.last_name || ''}`.trim() ||
    s?.name ||
    '';
  return String(raw).trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Merges HR staff (keyed by tenant user ID) and employee contacts (keyed by contact ID)
 * without duplicating the same person across different ID spaces.
 */
export function mergeAndDedupeStaff(primaryList: any[], secondaryList: any[] = []): any[] {
  const result: any[] = [];
  const seenIds = new Set<string>();
  const seenEmails = new Set<string>();
  const seenPhones = new Set<string>();
  const seenByName = new Map<string, Array<{ email: string; phone: string }>>();

  const addIfUnique = (item: any) => {
    if (!item || typeof item !== 'object') return;
    const id = String(item.id || item.contact_id || '').trim();
    const email = String(item.email || '').trim().toLowerCase();
    const phone = normalizeStaffPhone(item.phone || item.mobile);
    const name = normalizeStaffName(item);

    if (id && seenIds.has(id)) return;
    if (email && seenEmails.has(email)) return;
    if (phone && seenPhones.has(phone)) return;

    if (name && seenByName.has(name)) {
      const existingEntries = seenByName.get(name)!;
      const matchesExistingByName = existingEntries.some((existing) => {
        const emailConflict = Boolean(email && existing.email && email !== existing.email);
        const phoneConflict = Boolean(phone && existing.phone && phone !== existing.phone);
        return !emailConflict && !phoneConflict;
      });
      if (matchesExistingByName) return;
    }

    result.push(item);
    if (id) seenIds.add(id);
    if (email) seenEmails.add(email);
    if (phone) seenPhones.add(phone);
    if (name) {
      const entries = seenByName.get(name) || [];
      entries.push({ email, phone });
      seenByName.set(name, entries);
    }
  };

  (Array.isArray(primaryList) ? primaryList : []).forEach(addIfUnique);
  (Array.isArray(secondaryList) ? secondaryList : []).forEach(addIfUnique);

  return result;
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
