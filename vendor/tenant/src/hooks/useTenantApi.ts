import { useCallback } from 'react';
import { apiClient } from '@geeksman/core-ui';
import type {
  TenantCreatePayload,
  TenantDomainRecord,
  TenantRecord,
  TenantUpdatePayload,
} from '../types/tenant';

export function useTenantApi() {
  const listTenants = useCallback(async (): Promise<TenantRecord[]> => {
    const res = await apiClient.get('/tenant/list');
    return (res.data?.data || []) as TenantRecord[];
  }, []);

  const getTenant = useCallback(async (params: { id?: string; code?: string }): Promise<TenantRecord | null> => {
    const res = await apiClient.get('/tenant', { params });
    return (res.data?.data || null) as TenantRecord | null;
  }, []);

  const createTenant = useCallback(async (payload: TenantCreatePayload): Promise<TenantRecord | null> => {
    const res = await apiClient.post('/tenant', payload);
    return (res.data?.data || null) as TenantRecord | null;
  }, []);

  const updateTenant = useCallback(async (id: string, payload: TenantUpdatePayload): Promise<TenantRecord | null> => {
    const res = await apiClient.put(`/tenant/${encodeURIComponent(id)}`, payload);
    return (res.data?.data || null) as TenantRecord | null;
  }, []);

  const listTenantDomains = useCallback(async (tenantId: string): Promise<TenantDomainRecord[]> => {
    const res = await apiClient.get(`/tenant/${encodeURIComponent(tenantId)}/domains`);
    return (res.data?.data || []) as TenantDomainRecord[];
  }, []);

  const createTenantDomain = useCallback(
    async (
      tenantId: string,
      payload: { domain: string; app_type: string; is_primary: boolean }
    ): Promise<TenantDomainRecord | null> => {
      const res = await apiClient.post(`/tenant/${encodeURIComponent(tenantId)}/domains`, payload);
      return (res.data?.data || null) as TenantDomainRecord | null;
    },
    []
  );

  const deleteTenantDomain = useCallback(async (tenantId: string, domainId: string): Promise<void> => {
    await apiClient.delete(`/tenant/${encodeURIComponent(tenantId)}/domains/${encodeURIComponent(domainId)}`);
  }, []);

  const resetTenantDatabase = useCallback(async (tenantCode: string, adminPassword: string): Promise<void> => {
    await apiClient.post(`/tenant/${encodeURIComponent(tenantCode)}/reset`, {
      admin_password: adminPassword,
    });
  }, []);

  const seedTenantDemo = useCallback(async (tenantCode: string): Promise<void> => {
    await apiClient.post(`/tenant/${encodeURIComponent(tenantCode)}/seed-demo`, {});
  }, []);

  return {
    listTenants,
    getTenant,
    createTenant,
    updateTenant,
    listTenantDomains,
    createTenantDomain,
    deleteTenantDomain,
    resetTenantDatabase,
    seedTenantDemo,
  };
}
