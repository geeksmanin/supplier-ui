import { apiClient } from '@geeksman/core-ui';
import type { TenantUser } from '../types/user';

export async function fetchTenantUsers(): Promise<TenantUser[]> {
  const res = await apiClient.get('/tenant/users');
  const data = res.data?.data;
  if (!Array.isArray(data)) return [];

  return data.map((u: Record<string, unknown>) => ({
    id: String(u.id ?? ''),
    name: String(u.name ?? ''),
    email: u.email ? String(u.email) : undefined,
    phone: u.phone ? String(u.phone) : undefined,
    employee_id: u.employee_id ? String(u.employee_id) : undefined,
    tenant_code: u.tenant_code ? String(u.tenant_code) : undefined,
    is_active: typeof u.is_active === 'boolean' ? u.is_active : undefined,
  }));
}
